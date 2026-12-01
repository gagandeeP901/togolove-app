import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";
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

export default function Register() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  const mismatch =
    passwordConfirmation.length > 0 && password !== passwordConfirmation;

  const canSubmit =
    email.length > 0 &&
    password.length >= 8 &&
    password === passwordConfirmation &&
    acceptedTerms &&
    acceptedPrivacy;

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
          />
          <Field
            label="Mot de passe"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
            hint="8 caractères minimum."
          />
          <Field
            label="Confirmer le mot de passe"
            value={passwordConfirmation}
            onChangeText={setPasswordConfirmation}
            placeholder="••••••••"
            secureTextEntry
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

        <ButtonRow>
          <PrimaryButton
            title="Créer mon compte"
            disabled={!canSubmit}
            onPress={() => router.push("/application")}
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
  bottom: {
    color: light.textMuted,
    fontSize: 13,
    textAlign: "center",
    marginTop: 20,
  },
  link: { color: light.goldDark, fontWeight: "700" },
});
