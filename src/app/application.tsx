import { Link, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Linking, StyleSheet, Text, View } from "react-native";
import { apiRequest } from "../api/client";
import PhotoStep from "../components/PhotoStep";
import type { Option } from "../components/ui";
import {
  ButtonRow,
  Card,
  ChoiceField,
  Field,
  FixedField,
  Grid,
  PageTitle,
  PrimaryButton,
  Screen,
  SecondaryButton,
  Stepper,
} from "../components/ui";
import { fonts, light } from "../config/theme";

const GENDERS: Option<"male" | "female">[] = [
  { value: "male", label: "Homme" },
  { value: "female", label: "Femme" },
];
const MARITAL: Option<"single" | "divorced" | "widowed">[] = [
  { value: "single", label: "Célibataire" },
  { value: "divorced", label: "Divorcé(e)" },
  { value: "widowed", label: "Veuf / Veuve" },
];
const LOOKING: Option<"marriage" | "serious_relationship">[] = [
  { value: "marriage", label: "Mariage" },
  { value: "serious_relationship", label: "Relation sérieuse" },
];
const CHILDREN: Option<"yes" | "no">[] = [
  { value: "yes", label: "Oui" },
  { value: "no", label: "Non" },
];

type SubmitResponse = { data: { status: string; submitted_at: string } };
type ConfigResponse = { data: { tiktok_page_url: string } };

function labelOf<T extends string>(opts: Option<T>[], v: T | null) {
  return opts.find((o) => o.value === v)?.label ?? "-";
}

function ageFrom(dob: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
  const d = new Date(dob + "T00:00:00Z");
  if (isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - d.getUTCFullYear();
  const m = now.getUTCMonth() - d.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < d.getUTCDate())) age--;
  return age;
}

export default function Application() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState<"male" | "female" | null>(null);
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [profession, setProfession] = useState("");
  const [marital, setMarital] = useState<
    "single" | "divorced" | "widowed" | null
  >(null);
  const [looking, setLooking] = useState<
    "marriage" | "serious_relationship" | null
  >(null);
  const [ageMin, setAgeMin] = useState("");
  const [ageMax, setAgeMax] = useState("");
  const [children, setChildren] = useState<"yes" | "no" | null>(null);
  const [education, setEducation] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [tiktokUrl, setTiktokUrl] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<ConfigResponse>("GET", "/config")
      .then((res) => setTiktokUrl(res.data.tiktok_page_url))
      .catch(() => {});
  }, []);

  function validate() {
    const e: Record<string, string> = {};
    const req = "Ce champ est obligatoire.";

    if (!fullName.trim()) e.full_name = req;

    const age = ageFrom(dob);
    if (!dob) e.date_of_birth = req;
    else if (age === null) e.date_of_birth = "Format : AAAA-MM-JJ.";
    else if (age < 26) e.date_of_birth = "Vous devez avoir 26 ans ou plus.";

    if (!gender) e.gender = req;
    if (!/^[A-Z]{2}$/.test(country))
      e.country_of_residence = "Code pays à 2 lettres (ex. TG, FR).";
    if (!city.trim()) e.city = req;
    if (!/^\+[1-9]\d{7,14}$/.test(phone))
      e.phone = "Format international, ex. +22890123456.";
    if (!profession.trim()) e.profession = req;
    if (!marital) e.marital_status = req;
    if (!looking) e.looking_for = req;

    const min = Number(ageMin);
    const max = Number(ageMax);
    if (!ageMin || !Number.isInteger(min) || min < 18)
      e.preferred_age_min = "Minimum 18.";
    if (!ageMax || !Number.isInteger(max) || max > 99 || max < min)
      e.preferred_age_max = "Entre l’âge minimum et 99.";

    const tt = tiktok.replace(/^@/, "");
    if (!/^[A-Za-z0-9_.]{2,50}$/.test(tt))
      e.tiktok_username = "2 à 50 caractères : lettres, chiffres, _ ou .";

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function onContinue() {
    if (!validate()) return;
    const payload = {
      full_name: fullName.trim(),
      date_of_birth: dob,
      gender,
      nationality: "TG",
      country_of_residence: country,
      city: city.trim(),
      phone,
      profession: profession.trim(),
      marital_status: marital,
      looking_for: looking,
      preferred_age_min: Number(ageMin),
      preferred_age_max: Number(ageMax),
      has_children: children === null ? null : children === "yes",
      education_level: education.trim() || null,
      tiktok_username: tiktok,
    };
    console.log("PROFILE PAYLOAD", JSON.stringify(payload, null, 2));
    setStep(2);
  }

  async function onSubmit() {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<SubmitResponse>(
        "POST",
        "/application/submit",
      );
      console.log("SUBMIT RESPONSE", JSON.stringify(res));
      router.replace("/status");
    } catch (e) {
      console.log("SUBMIT ERROR", e);
      setSubmitError(
        "Envoi impossible. Vérifiez votre connexion et réessayez.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const reviewRows: [string, string][] = [
    ["Nom complet", fullName.trim()],
    ["Date de naissance", dob],
    ["Genre", labelOf(GENDERS, gender)],
    ["Nationalité", "Togolaise (TG)"],
    ["Résidence", `${city.trim()}, ${country}`],
    ["Téléphone", phone],
    ["Profession", profession.trim()],
    ["Situation", labelOf(MARITAL, marital)],
    ["Je recherche", labelOf(LOOKING, looking)],
    ["Âge souhaité", `${ageMin} – ${ageMax} ans`],
    ["TikTok", tiktok.startsWith("@") ? tiktok : `@${tiktok}`],
  ];

  return (
    <Screen>
      <Link href="/" replace style={styles.back}>
        ← Accueil
      </Link>

      <PageTitle>Votre candidature</PageTitle>

      <Stepper
        step={step}
        labels={["Profil", "Photos", "Résumé"]}
        onStepPress={setStep}
      />

      <Card>
        {step === 1 && (
          <View>
            <Text style={styles.heading}>Votre profil</Text>
            <Text style={styles.sub}>
              Tous les champs sont obligatoires, sauf ceux marqués «
              (facultatif) ».
            </Text>

            <Grid>
              <Field
                label="Nom complet"
                value={fullName}
                onChangeText={setFullName}
                placeholder="Kofi Mensah"
                error={errors.full_name}
              />
              <Field
                half
                label="Date de naissance (AAAA-MM-JJ)"
                value={dob}
                onChangeText={setDob}
                placeholder="1995-04-12"
                error={errors.date_of_birth}
              />
              <ChoiceField
                half
                label="Genre"
                options={GENDERS}
                value={gender}
                onChange={setGender}
                error={errors.gender}
              />
              <FixedField half label="Nationalité" value="Togolaise (TG)" />
              <Field
                half
                label="Pays de résidence"
                value={country}
                onChangeText={(t) => setCountry(t.toUpperCase())}
                maxLength={2}
                autoCapitalize="characters"
                placeholder="TG"
                hint="Code à 2 lettres, ex. TG, FR."
                error={errors.country_of_residence}
              />
              <Field
                half
                label="Ville"
                value={city}
                onChangeText={setCity}
                placeholder="Lomé"
                error={errors.city}
              />
              <Field
                half
                label="Téléphone"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="+22890123456"
                error={errors.phone}
              />
              <Field
                half
                label="Profession"
                value={profession}
                onChangeText={setProfession}
                placeholder="Ingénieur"
                error={errors.profession}
              />
              <ChoiceField
                half
                label="Situation matrimoniale"
                options={MARITAL}
                value={marital}
                onChange={setMarital}
                error={errors.marital_status}
              />
              <ChoiceField
                half
                label="Je recherche"
                options={LOOKING}
                value={looking}
                onChange={setLooking}
                error={errors.looking_for}
              />
              <Field
                half
                label="Âge minimum souhaité"
                value={ageMin}
                onChangeText={setAgeMin}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="18 ou plus"
                error={errors.preferred_age_min}
              />
              <Field
                half
                label="Âge maximum souhaité"
                value={ageMax}
                onChangeText={setAgeMax}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="99 maximum"
                error={errors.preferred_age_max}
              />
              <ChoiceField
                half
                label="Avez-vous des enfants ? (facultatif)"
                options={CHILDREN}
                value={children}
                onChange={setChildren}
              />
              <Field
                label="Niveau d’études (facultatif)"
                value={education}
                onChangeText={setEducation}
                placeholder="Master"
              />
              <Field
                label="Nom d’utilisateur TikTok"
                value={tiktok}
                onChangeText={setTiktok}
                autoCapitalize="none"
                placeholder="@kofi_m"
                error={errors.tiktok_username}
                hint={
                  <>
                    Vous devez suivre la page TikTok officielle TOGOLOVE.
                    L’équipe vérifie cela manuellement.{" "}
                    {tiktokUrl ? (
                      <Text
                        style={styles.link}
                        onPress={() => Linking.openURL(tiktokUrl)}
                      >
                        Ouvrir la page TikTok TOGOLOVE
                      </Text>
                    ) : null}
                  </>
                }
              />
            </Grid>

            {Object.keys(errors).length > 0 && (
              <Text style={styles.summaryError}>
                Veuillez corriger les champs en rouge ci-dessus.
              </Text>
            )}

            <ButtonRow>
              <PrimaryButton title="Continuer" onPress={onContinue} />
            </ButtonRow>
          </View>
        )}

        <View style={{ display: step === 2 ? "flex" : "none" }}>
          <PhotoStep
            onBack={() => setStep(1)}
            onNext={(uris) => {
              setPhotos(uris);
              setStep(3);
            }}
          />
        </View>

        {step === 3 && (
          <View>
            <Text style={styles.heading}>Vérifiez vos informations</Text>

            <View style={styles.reviewBox}>
              {reviewRows.map(([k, v]) => (
                <View key={k} style={styles.reviewRow}>
                  <Text style={styles.reviewKey}>{k}</Text>
                  <Text style={styles.reviewVal}>{v}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.photosLabel}>Vos 5 photos</Text>
            <View style={styles.thumbs}>
              {photos.map((uri, i) => (
                <Image key={i} source={{ uri }} style={styles.thumb} />
              ))}
            </View>

            <Text style={styles.notice}>
              Une fois envoyée, votre candidature ne peut plus être modifiée.
              Seul l’administrateur TOGOLOVE peut voir vos photos.
            </Text>

            {submitError && (
              <Text style={styles.summaryError}>{submitError}</Text>
            )}

            <ButtonRow>
              <SecondaryButton title="Retour" onPress={() => setStep(2)} />
              <PrimaryButton
                title={
                  submitting ? "Envoi en cours..." : "Envoyer ma candidature"
                }
                disabled={submitting}
                onPress={onSubmit}
              />
            </ButtonRow>
          </View>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { color: light.pageGold, fontSize: 15 },
  heading: { fontFamily: fonts.serif, fontSize: 22, color: light.text },
  sub: { color: light.textMuted, fontSize: 13, marginTop: 6, lineHeight: 19 },
  link: { color: light.goldDark, fontWeight: "700" },
  summaryError: { color: light.error, fontSize: 12, marginTop: 14 },
  reviewBox: {
    backgroundColor: light.background,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginTop: 14,
  },
  reviewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    gap: 12,
  },
  reviewKey: { color: light.textMuted, fontSize: 13 },
  reviewVal: {
    color: light.text,
    fontSize: 13,
    fontWeight: "600",
    flexShrink: 1,
    textAlign: "right",
  },
  photosLabel: {
    color: light.text,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 16,
  },
  thumbs: { flexDirection: "row", gap: 8, marginTop: 8 },
  thumb: { flex: 1, aspectRatio: 3 / 4, borderRadius: 8 },
  notice: {
    color: light.textMuted,
    fontSize: 12,
    marginTop: 14,
    lineHeight: 18,
  },
});
