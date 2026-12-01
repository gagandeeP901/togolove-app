import { Link, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Linking, StyleSheet, Text, View } from "react-native";
import { apiRequest } from "../api/client";
import DateField from "../components/DateField";
import PhotoStep from "../components/PhotoStep";
import SelectField from "../components/SelectField";
import type { Option } from "../components/ui";
import {
  ButtonRow,
  Card,
  Field,
  FixedField,
  Grid,
  PageTitle,
  PrimaryButton,
  Row,
  Screen,
  SecondaryButton,
  Stepper,
} from "../components/ui";
import { MIN_AGE } from "../config/rules";
import { fonts, light } from "../config/theme";

const GENDERS: Option<"male" | "female">[] = [
  { value: "male", label: "Homme" },
  { value: "female", label: "Femme" },
];
const COUNTRIES: Option<string>[] = [
  { value: "TG", label: "Togo" },
  { value: "FR", label: "France" },
  { value: "BE", label: "Belgique" },
  { value: "CA", label: "Canada" },
  { value: "US", label: "États-Unis" },
  { value: "GB", label: "Royaume-Uni" },
  { value: "DE", label: "Allemagne" },
  { value: "CH", label: "Suisse" },
  { value: "IT", label: "Italie" },
  { value: "ES", label: "Espagne" },
  { value: "NL", label: "Pays-Bas" },
  { value: "CI", label: "Côte d’Ivoire" },
  { value: "BJ", label: "Bénin" },
  { value: "GH", label: "Ghana" },
  { value: "NG", label: "Nigeria" },
  { value: "BF", label: "Burkina Faso" },
  { value: "SN", label: "Sénégal" },
  { value: "GA", label: "Gabon" },
  { value: "CM", label: "Cameroun" },
  { value: "ZA", label: "Afrique du Sud" },
  { value: "AE", label: "Émirats arabes unis" },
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
const CHILDREN: Option<"none" | "yes" | "no">[] = [
  { value: "none", label: "Non précisé" },
  { value: "yes", label: "Oui" },
  { value: "no", label: "Non" },
];

type SubmitResponse = { data: { status: string; submitted_at: string } };
type ConfigResponse = { data: { tiktok_page_url: string } };

function labelOf<T extends string>(opts: Option<T>[], v: T | null) {
  return opts.find((o) => o.value === v)?.label ?? "-";
}

// iso = "AAAA-MM-JJ"
function ageFrom(iso: string): number {
  const d = new Date(iso + "T00:00:00Z");
  const now = new Date();
  let age = now.getUTCFullYear() - d.getUTCFullYear();
  const m = now.getUTCMonth() - d.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < d.getUTCDate())) age--;
  return age;
}

function tooYoungMessage(g: "male" | "female") {
  return g === "female"
    ? `Les femmes doivent avoir ${MIN_AGE.female} ans ou plus.`
    : `Les hommes doivent avoir ${MIN_AGE.male} ans ou plus.`;
}

// Two boxes under the date field: the one of the selected gender is highlighted
function AgeRules(props: { gender: "male" | "female" | null }) {
  const male = props.gender === "male";
  const female = props.gender === "female";
  return (
    <View style={styles.rules}>
      <View style={[styles.rule, male && styles.ruleOn]}>
        <Text style={[styles.ruleText, male && styles.ruleTextOn]}>
          Hommes : min. {MIN_AGE.male} ans
        </Text>
      </View>
      <View style={[styles.rule, female && styles.ruleOn]}>
        <Text style={[styles.ruleText, female && styles.ruleTextOn]}>
          Femmes : min. {MIN_AGE.female} ans
        </Text>
      </View>
    </View>
  );
}

export default function Application() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState(""); // "AAAA-MM-JJ"
  const [gender, setGender] = useState<"male" | "female" | null>(null);
  const [country, setCountry] = useState("TG");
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
  const [children, setChildren] = useState<"none" | "yes" | "no">("none");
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

  function clearError(key: string) {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  // Live date check (invalid date, or too young for the selected gender)
  const age = dob ? ageFrom(dob) : null;
  const badDate = age !== null && (age < 0 || age > 100);
  const tooYoung =
    age !== null && !badDate && !!gender && age < MIN_AGE[gender];
  const dobError =
    errors.date_of_birth ??
    (badDate
      ? "Date invalide."
      : tooYoung && gender
        ? tooYoungMessage(gender)
        : undefined);

  function validate() {
    const e: Record<string, string> = {};
    const req = "Ce champ est obligatoire.";

    if (!fullName.trim()) e.full_name = req;

    if (!dob) e.date_of_birth = req;
    else if (badDate) e.date_of_birth = "Date invalide.";
    else if (gender && age !== null && age < MIN_AGE[gender])
      e.date_of_birth = tooYoungMessage(gender);

    if (!gender) e.gender = req;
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
      has_children: children === "none" ? null : children === "yes",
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
    ["Date de naissance", dob ? dob.split("-").reverse().join("/") : ""],
    ["Genre", labelOf(GENDERS, gender)],
    ["Nationalité", "Togolaise"],
    ["Résidence", `${city.trim()}, ${labelOf(COUNTRIES, country)}`],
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
        labels={["Profil", "Photos", "Vérification"]}
        onStepPress={setStep}
      />

      <Card>
        {step === 1 && (
          <View>
            <Text style={styles.heading}>Votre profil</Text>
            <Text style={styles.sub}>
              Tous les champs sont obligatoires, sauf ceux marqués « facultatif
              ».
            </Text>

            <Grid>
              <Field
                label="Nom complet"
                value={fullName}
                onChangeText={setFullName}
                error={errors.full_name}
              />

              <Row>
                <DateField
                  half
                  label="Date de naissance"
                  value={dob}
                  onChange={(v) => {
                    setDob(v);
                    clearError("date_of_birth");
                  }}
                  error={dobError}
                  footer={<AgeRules gender={gender} />}
                />
                <SelectField
                  half
                  label="Genre"
                  options={GENDERS}
                  value={gender}
                  onChange={(v) => {
                    setGender(v);
                    clearError("gender");
                    clearError("date_of_birth");
                  }}
                  error={errors.gender}
                />
              </Row>

              <Row>
                <FixedField half label="Nationalité" value="Togolaise" />
                <SelectField
                  half
                  label="Pays de résidence"
                  options={COUNTRIES}
                  value={country}
                  onChange={setCountry}
                />
              </Row>

              <Row>
                <Field
                  half
                  label="Ville"
                  value={city}
                  onChangeText={setCity}
                  error={errors.city}
                />
                <Field
                  half
                  label="Téléphone"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  placeholder="+22890123456"
                  hint="Format international, ex. +22890123456."
                  error={errors.phone}
                />
              </Row>

              <Row>
                <Field
                  half
                  label="Profession"
                  value={profession}
                  onChangeText={setProfession}
                  error={errors.profession}
                />
                <SelectField
                  half
                  label="Situation matrimoniale"
                  options={MARITAL}
                  value={marital}
                  onChange={setMarital}
                  error={errors.marital_status}
                />
              </Row>

              <Row>
                <SelectField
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
                  error={errors.preferred_age_min}
                />
              </Row>

              <Row>
                <Field
                  half
                  label="Âge maximum souhaité"
                  value={ageMax}
                  onChangeText={setAgeMax}
                  keyboardType="number-pad"
                  maxLength={2}
                  error={errors.preferred_age_max}
                />
                <SelectField
                  half
                  label="Avez-vous des enfants ? (facultatif)"
                  options={CHILDREN}
                  value={children}
                  onChange={setChildren}
                />
              </Row>

              <Row>
                <Field
                  half
                  label="Niveau d’études (facultatif)"
                  value={education}
                  onChangeText={setEducation}
                />
                <View style={styles.spacer} />
              </Row>

              <Field
                label="Nom d’utilisateur TikTok"
                value={tiktok}
                onChangeText={setTiktok}
                autoCapitalize="none"
                placeholder="@kofi_m"
                error={errors.tiktok_username}
                hint={
                  <>
                    Vous devez suivre la page officielle TOGOLOVE sur TikTok.
                    Notre équipe le vérifiera manuellement.
                    {tiktokUrl ? (
                      <>
                        {"\n"}
                        <Text
                          style={styles.link}
                          onPress={() => Linking.openURL(tiktokUrl)}
                        >
                          Ouvrir la page TikTok TOGOLOVE
                        </Text>
                      </>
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

            <View style={styles.continueWrap}>
              <PrimaryButton title="Continuer" onPress={onContinue} />
            </View>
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
  link: {
    color: light.goldDark,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  spacer: { flex: 1 },
  continueWrap: { alignItems: "flex-end", marginTop: 24 },
  summaryError: { color: light.error, fontSize: 12, marginTop: 14 },

  rules: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 },
  rule: {
    borderWidth: 1,
    borderColor: light.border,
    backgroundColor: light.background,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  ruleOn: { borderColor: light.gold, backgroundColor: light.goldSoft },
  ruleText: { color: light.textMuted, fontSize: 11 },
  ruleTextOn: { color: light.goldDark, fontWeight: "700" },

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
