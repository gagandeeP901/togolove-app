import { Link } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import {
    ButtonRow,
    Card,
    Field,
    Grid,
    PageTitle,
    PrimaryButton,
    Screen,
} from "../components/ui";
import { light } from "../config/theme";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <Screen>
      <Link href="/" replace style={styles.back}>
        ← Accueil
      </Link>

      <PageTitle subtitle="Heureux de vous revoir">Connexion</PageTitle>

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
          />
        </Grid>

        <Text style={styles.forgot}>Mot de passe oublié ?</Text>

        <ButtonRow>
          <PrimaryButton title="Se connecter" />
        </ButtonRow>

        <Text style={styles.bottom}>
          Pas encore de compte ?{" "}
          <Link href="/register" style={styles.link}>
            Créer un compte
          </Link>
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { color: light.pageGold, fontSize: 15 },
  forgot: {
    color: light.goldDark,
    fontSize: 13,
    textAlign: "right",
    marginTop: 12,
  },
  bottom: {
    color: light.textMuted,
    fontSize: 13,
    textAlign: "center",
    marginTop: 20,
  },
  link: { color: light.goldDark, fontWeight: "700" },
});
