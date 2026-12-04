import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { apiRequest } from "../api/client";
import DateField from "../components/DateField";
import PhotoStep from "../components/PhotoStep";
import SelectField from "../components/SelectField";
import TikTokButton from "../components/TikTokButton";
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
import { countryOptions } from "../config/countries";
import { useLocale } from "../i18n";
import { fonts, light } from "../config/theme";
import type { TranslationKey } from "../i18n";
import { useT } from "../i18n";

type OptKey<T extends string> = { value: T; key: TranslationKey };

const GENDER_KEYS: OptKey<"male" | "female">[] = [
  { value: "male", key: "gender.male" },
  { value: "female", key: "gender.female" },
];
const MARITAL_KEYS: OptKey<"single" | "divorced" | "widowed">[] = [
  { value: "single", key: "marital.single" },
  { value: "divorced", key: "marital.divorced" },
  { value: "widowed", key: "marital.widowed" },
];
const LOOKING_KEYS: OptKey<"marriage" | "serious_relationship">[] = [
  { value: "marriage", key: "looking.marriage" },
  { value: "serious_relationship", key: "looking.serious_relationship" },
];
const CHILDREN_KEYS: OptKey<"none" | "yes" | "no">[] = [
  { value: "none", key: "children.none" },
  { value: "yes", key: "children.yes" },
  { value: "no", key: "children.no" },
];

// Turn a list of keys into options with the label in the current language
function opts<T extends string>(
  list: OptKey<T>[],
  t: (k: TranslationKey) => string,
): Option<T>[] {
  return list.map((o) => ({ value: o.value, label: t(o.key) }));
}

type SubmitResponse = { data: { status: string; submitted_at: string } };

function labelOf<T extends string>(list: Option<T>[], v: T | null) {
  return list.find((o) => o.value === v)?.label ?? "-";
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

// Two boxes under the date field: the one of the selected gender is highlighted
function AgeRules(props: { gender: "male" | "female" | null }) {
  const t = useT();
  const locale = useLocale();
  const male = props.gender === "male";
  const female = props.gender === "female";
  return (
    <View style={styles.rules}>
      <View style={[styles.rule, male && styles.ruleOn]}>
        <Text style={[styles.ruleText, male && styles.ruleTextOn]}>
          {t("app.ageRule.men").replace("{n}", String(MIN_AGE.male))}
        </Text>
      </View>
      <View style={[styles.rule, female && styles.ruleOn]}>
        <Text style={[styles.ruleText, female && styles.ruleTextOn]}>
          {t("app.ageRule.women").replace("{n}", String(MIN_AGE.female))}
        </Text>
      </View>
    </View>
  );
}

// International calling codes for commonly selected residence countries.
// Existing manually entered phone numbers are never overwritten.
const DIAL_CODES: Record<string, string> = {
  TG: "+228", FR: "+33", BE: "+32", CA: "+1", US: "+1", GB: "+44",
  DE: "+49", CH: "+41", IT: "+39", ES: "+34", NL: "+31", CI: "+225",
  BJ: "+229", GH: "+233", NG: "+234", BF: "+226", SN: "+221", GA: "+241",
  CM: "+237", ZA: "+27", AE: "+971", MA: "+212", IN: "+91", AU: "+61",
  BR: "+55", CN: "+86", JP: "+81", KR: "+82", PT: "+351", IE: "+353",
  SE: "+46", NO: "+47", DK: "+45", FI: "+358", LU: "+352", AT: "+43",
  RU: "+7", TR: "+90", SA: "+966", QA: "+974", KW: "+965", EG: "+20",
  KE: "+254", UG: "+256", TZ: "+255", RW: "+250", ET: "+251", DZ: "+213",
  TN: "+216", LY: "+218", ML: "+223", NE: "+227", TD: "+235", CG: "+242",
  CD: "+243", GM: "+220", GN: "+224", SL: "+232", LR: "+231", MU: "+230",
  MX: "+52", AR: "+54", CL: "+56", CO: "+57", PE: "+51", NZ: "+64",
  SG: "+65", MY: "+60", TH: "+66", ID: "+62", PH: "+63", PK: "+92",
  BD: "+880", LK: "+94", NP: "+977", UA: "+380", PL: "+48", GR: "+30",
  IS: "+354", HR: "+385", CZ: "+420", RO: "+40", HU: "+36", IL: "+972",
  JO: "+962", LB: "+961", IR: "+98", IQ: "+964", BH: "+973", OM: "+968",
};

export default function Application() {
  const router = useRouter();
  const t = useT();
  const locale = useLocale();
  const [step, setStep] = useState(1);

  const GENDERS = opts(GENDER_KEYS, t);
  const COUNTRIES = countryOptions(locale);
  const MARITAL = opts(MARITAL_KEYS, t);
  const LOOKING = opts(LOOKING_KEYS, t);
  const CHILDREN = opts(CHILDREN_KEYS, t);

  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState(""); // "AAAA-MM-JJ"
  const [gender, setGender] = useState<"male" | "female" | null>(null);
  const [country, setCountry] = useState("TG");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("+228");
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

  function tooYoungMessage(g: "male" | "female") {
    return g === "female"
      ? t("app.err.tooYoungWomen").replace("{n}", String(MIN_AGE.female))
      : t("app.err.tooYoungMen").replace("{n}", String(MIN_AGE.male));
  }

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
      ? t("app.err.invalidDate")
      : tooYoung && gender
        ? tooYoungMessage(gender)
        : undefined);

  function validate() {
    const e: Record<string, string> = {};
    const req = t("common.required");

    if (!fullName.trim()) e.full_name = req;

    if (!dob) e.date_of_birth = req;
    else if (badDate) e.date_of_birth = t("app.err.invalidDate");
    else if (gender && age !== null && age < MIN_AGE[gender])
      e.date_of_birth = tooYoungMessage(gender);

    if (!gender) e.gender = req;
    if (!city.trim()) e.city = req;
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) e.phone = t("app.f.phoneHint");
    if (!profession.trim()) e.profession = req;
    if (!marital) e.marital_status = req;
    if (!looking) e.looking_for = req;

    const min = Number(ageMin);
    const max = Number(ageMax);
    if (!ageMin || !Number.isInteger(min) || min < 18)
      e.preferred_age_min = t("app.err.min18");
    if (!ageMax || !Number.isInteger(max) || max > 99 || max < min)
      e.preferred_age_max = t("app.err.maxAge");

    const tt = tiktok.replace(/^@/, "");
    if (!/^[A-Za-z0-9_.]{2,50}$/.test(tt))
      e.tiktok_username = t("app.err.tiktok");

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
      setSubmitError(t("app.err.submit"));
    } finally {
      setSubmitting(false);
    }
  }

  const reviewRows: [string, string][] = [
    [t("app.f.fullName"), fullName.trim()],
    [t("app.f.dob"), dob ? dob.split("-").reverse().join("/") : ""],
    [t("app.f.gender"), labelOf(GENDERS, gender)],
    [t("app.f.nationality"), t("app.f.nationalityValue")],
    [
      t("app.review.residence"),
      `${city.trim()}, ${labelOf(COUNTRIES, country)}`,
    ],
    [t("app.f.phone"), phone],
    [t("app.f.profession"), profession.trim()],
    [t("app.review.situation"), labelOf(MARITAL, marital)],
    [t("app.f.looking"), labelOf(LOOKING, looking)],
    [t("app.review.prefAge"), `${ageMin} – ${ageMax} ${t("common.years")}`],
    ["TikTok", tiktok.startsWith("@") ? tiktok : `@${tiktok}`],
  ];

  return (
    <Screen>
      <Link href="/" replace style={styles.back}>
        {t("common.home")}
      </Link>

      <PageTitle>{t("app.title")}</PageTitle>

      <Stepper
        step={step}
        labels={[
          t("app.step.profile"),
          t("app.step.photos"),
          t("app.step.review"),
        ]}
        onStepPress={setStep}
      />

      <Card>
        {step === 1 && (
          <View>
            <Text style={styles.heading}>{t("app.profile.title")}</Text>
            <Text style={styles.sub}>{t("app.profile.sub")}</Text>

            <Grid>
              <Field
                label={t("app.f.fullName")}
                value={fullName}
                onChangeText={setFullName}
                error={errors.full_name}
              />

              <Row>
                <DateField
                  half
                  label={t("app.f.dob")}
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
                  label={t("app.f.gender")}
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
                <FixedField
                  half
                  label={t("app.f.nationality")}
                  value={t("app.f.nationalityValue")}
                />
                <SelectField
                  half
                  label={t("app.f.country")}
                  options={COUNTRIES}
                  value={country}
                  onChange={(v) => {
                    setCountry(v);
                    const dial = DIAL_CODES[v];
                    if (dial && (!phone.trim() || phone.trim() === DIAL_CODES[country])) setPhone(dial);
                  }}
                  searchable
                  showCountryFlags
                  searchPlaceholder={locale === "fr" ? "Rechercher un pays…" : "Search countries…"}
                />
              </Row>

              <Row>
                <Field
                  half
                  label={t("app.f.city")}
                  value={city}
                  onChangeText={setCity}
                  error={errors.city}
                />
                <Field
                  half
                  label={t("app.f.phone")}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  placeholder="+22890123456"
                  hint={t("app.f.phoneHint")}
                  error={errors.phone}
                />
              </Row>

              <Row>
                <Field
                  half
                  label={t("app.f.profession")}
                  value={profession}
                  onChangeText={setProfession}
                  error={errors.profession}
                />
                <SelectField
                  half
                  label={t("app.f.marital")}
                  options={MARITAL}
                  value={marital}
                  onChange={setMarital}
                  error={errors.marital_status}
                />
              </Row>

              <Row>
                <SelectField
                  half
                  label={t("app.f.looking")}
                  options={LOOKING}
                  value={looking}
                  onChange={setLooking}
                  error={errors.looking_for}
                />
                <Field
                  half
                  label={t("app.f.ageMin")}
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
                  label={t("app.f.ageMax")}
                  value={ageMax}
                  onChangeText={setAgeMax}
                  keyboardType="number-pad"
                  maxLength={2}
                  error={errors.preferred_age_max}
                />
                <SelectField
                  half
                  label={t("app.f.children")}
                  options={CHILDREN}
                  value={children}
                  onChange={setChildren}
                />
              </Row>

              <Row>
                <Field
                  half
                  label={t("app.f.education")}
                  value={education}
                  onChangeText={setEducation}
                />
                <View style={styles.spacer} />
              </Row>

              <Field
                label={t("app.f.tiktok")}
                value={tiktok}
                onChangeText={setTiktok}
                autoCapitalize="none"
                placeholder="@kofi_m"
                error={errors.tiktok_username}
                hint={t("app.f.tiktokHint")}
              />
              <TikTokButton variant="light" />
            </Grid>

            {Object.keys(errors).length > 0 && (
              <Text style={styles.summaryError}>{t("app.err.fix")}</Text>
            )}

            <View style={styles.continueWrap}>
              <PrimaryButton
                title={t("common.continue")}
                onPress={onContinue}
              />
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
            <Text style={styles.heading}>{t("app.review.title")}</Text>

            <View style={styles.reviewBox}>
              {reviewRows.map(([k, v]) => (
                <View key={k} style={styles.reviewRow}>
                  <Text style={styles.reviewKey}>{k}</Text>
                  <Text style={styles.reviewVal}>{v}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.photosLabel}>{t("app.review.photos")}</Text>
            <View style={styles.thumbs}>
              {photos.map((uri, i) => (
                <Image key={i} source={{ uri }} style={styles.thumb} />
              ))}
            </View>

            <Text style={styles.notice}>{t("app.review.notice")}</Text>

            {submitError && (
              <Text style={styles.summaryError}>{submitError}</Text>
            )}

            <ButtonRow>
              <SecondaryButton
                title={t("common.backBtn")}
                onPress={() => setStep(2)}
              />
              <PrimaryButton
                title={
                  submitting ? t("app.review.sending") : t("app.review.send")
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
  back: { fontFamily: fonts.sans, color: light.pageGold, fontSize: 15 },
  heading: { fontFamily: fonts.serif, fontSize: 22, color: light.text },
  sub: {
    fontFamily: fonts.sans,
    color: light.textMuted,
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
  },
  spacer: { flex: 1 },
  continueWrap: { alignItems: "flex-end", marginTop: 24 },
  summaryError: {
    fontFamily: fonts.sans,
    color: light.error,
    fontSize: 12,
    marginTop: 14,
  },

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
  ruleText: { fontFamily: fonts.sans, color: light.textMuted, fontSize: 11 },
  ruleTextOn: { fontFamily: fonts.sansBold, color: light.goldDark },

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
  reviewKey: { fontFamily: fonts.sans, color: light.textMuted, fontSize: 13 },
  reviewVal: {
    fontFamily: fonts.sansSemiBold,
    color: light.text,
    fontSize: 13,
    flexShrink: 1,
    textAlign: "right",
  },
  photosLabel: {
    fontFamily: fonts.sansSemiBold,
    color: light.text,
    fontSize: 13,
    marginTop: 16,
  },
  thumbs: { flexDirection: "row", gap: 8, marginTop: 8 },
  thumb: { flex: 1, aspectRatio: 3 / 4, borderRadius: 8 },
  notice: {
    fontFamily: fonts.sans,
    color: light.textMuted,
    fontSize: 12,
    marginTop: 14,
    lineHeight: 18,
  },
});
