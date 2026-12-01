import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { apiRequest, asApiError } from "../api/client";
import { routeForStatus } from "../auth/routing";
import { saveToken } from "../auth/session";
import {
  ButtonRow,
  Card,
  CheckRow,
  Field,
  Grid,
  PageTitle,
  PrimaryButton,
  Screen,
} from "../components/ui";
import { light } from "../config/theme";

type AuthResponse = {
  data: {
    token: string;
    user: {
      id: number;
      email: string;
      role: string;
      status: string;
      locale: string;
    };
  };
};

export default function Register() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const mismatch =
    passwordConfirmation.length > 0 && password !== passwordConfirmation;

  const canSubmit =
    email.length > 0 &&
    password.length >= 8 &&
    password === passwordConfirmation &&
    acceptedTerms &&
    acceptedPrivacy;

  async function onRegister() {
    setErrors({});
    setFormError(null);
    setLoading(true);
    try {
      const res = await apiRequest<AuthResponse>("POST", "/auth/register", {
        email: email.trim(),
        password,
        password_confirmation: passwordConfirmation,
        accepted_terms: acceptedTerms,
        accepted_privacy: acceptedPrivacy,
      });
      await saveToken(res.data.token);
      router.replace(routeForStatus(res.data.user.status));
    } catch (err) {
      const api = asApiError(err);
      if (api.status === 422 && api.errors) {
        setErrors({
          email: api.errors.email?.[0],
          password: api.errors.password?.[0],
        });
      } else if (api.status === 429) {
        setFormError("Trop de tentatives. Réessayez dans une minute.");
      } else {
        setFormError(api.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Link href="/" replace style={styles.back}>
        ← Accueil
      </Link>

      <PageTitle subtitle="Réservé aux Togolais : femmes dès 23 ans, hommes dès 26 ans">
        Créer un compte
      </PageTitle>

      <Card>
        <Grid>
          <Field
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            placeholder="vous@exemple.com"
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />
          <Field
            label="Mot de passe"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
            autoCapitalize="none"
            hint="8 caractères minimum."
            error={errors.password}
          />
          <Field
            label="Confirmer le mot de passe"
            value={passwordConfirmation}
            onChangeText={setPasswordConfirmation}
            placeholder="••••••••"
            secureTextEntry
            autoCapitalize="none"
            error={
              mismatch ? "Les mots de passe ne correspondent pas." : undefined
            }
          />
        </Grid>

        <CheckRow
          checked={acceptedTerms}
          onToggle={() => setAcceptedTerms(!acceptedTerms)}
        >
          J’accepte les{" "}
          <Text style={styles.link}>Conditions d’utilisation</Text>
        </CheckRow>

        <CheckRow
          checked={acceptedPrivacy}
          onToggle={() => setAcceptedPrivacy(!acceptedPrivacy)}
        >
          J’accepte la{" "}
          <Text style={styles.link}>Politique de confidentialité</Text>
        </CheckRow>

        {formError && <Text style={styles.formError}>{formError}</Text>}

        <ButtonRow>
          <PrimaryButton
            title={loading ? "Création..." : "Créer mon compte"}
            disabled={!canSubmit || loading}
            onPress={onRegister}
          />
        </ButtonRow>

        <Text style={styles.bottom}>
          Déjà un compte ?{" "}
          <Link href="/login" style={styles.link}>
            Connexion
          </Link>
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { color: light.pageGold, fontSize: 15 },
  formError: { color: light.error, fontSize: 13, marginTop: 14 },
  bottom: {
    color: light.textMuted,
    fontSize: 13,
    textAlign: "center",
    marginTop: 20,
  },
  link: { color: light.goldDark, fontWeight: "700" },
});
