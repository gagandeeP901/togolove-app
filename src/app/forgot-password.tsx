import { Link } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { apiRequest, asApiError } from "../api/client";
import {
  ButtonRow,
  Card,
  Field,
  Grid,
  PageTitle,
  PrimaryButton,
  Screen,
} from "../components/ui";
import { fonts, light } from "../config/theme";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSend() {
    if (!email.trim() || !email.includes("@")) {
      setError("Entrez une adresse e-mail valide.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await apiRequest("POST", "/auth/forgot-password", {
        email: email.trim(),
      });
      setSent(true);
    } catch (err) {
      const api = asApiError(err);
      setError(
        api.status === 429
          ? "Trop de tentatives. Réessayez dans une minute."
          : api.message,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Link href="/login" replace style={styles.back}>
        ← Connexion
      </Link>

      <PageTitle subtitle="Nous vous enverrons un lien de réinitialisation">
        Mot de passe oublié
      </PageTitle>

      <Card>
        {sent ? (
          <View>
            <Text style={styles.success}>
              Si un compte existe pour cette adresse, un e-mail de
              réinitialisation vient d’être envoyé. Vérifiez votre boîte de
              réception.
            </Text>
            <Link href="/login" replace style={styles.backBtn}>
              Retour à la connexion
            </Link>
          </View>
        ) : (
          <View>
            <Grid>
              <Field
                label="E-mail"
                value={email}
                onChangeText={setEmail}
                placeholder="vous@exemple.com"
                keyboardType="email-address"
                autoCapitalize="none"
                error={error ?? undefined}
              />
            </Grid>
            <ButtonRow>
              <PrimaryButton
                title={loading ? "Envoi..." : "Envoyer le lien"}
                disabled={loading}
                onPress={onSend}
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
  success: {
    fontFamily: fonts.sans,
    color: light.text,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  backBtn: {
    fontFamily: fonts.sansBold,
    color: light.goldDark,
    fontSize: 14,
    textAlign: "center",
    marginTop: 20,
  },
});
