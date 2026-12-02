import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { apiRequest, asApiError } from "../api/client";
import { routeForStatus } from "../auth/routing";
import { saveToken } from "../auth/session";
import {
  ButtonRow,
  Card,
  Field,
  Grid,
  PageTitle,
  PrimaryButton,
  Screen,
} from "../components/ui";
import { ENV } from "../config/env";
import { fonts, light } from "../config/theme";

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

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onLogin() {
    const e: Record<string, string> = {};
    if (!email.trim() || !email.includes("@"))
      e.email = "Entrez une adresse e-mail valide.";
    if (!password) e.password = "Entrez votre mot de passe.";
    setErrors(e);
    setFormError(null);
    if (Object.keys(e).length > 0) return;

    setLoading(true);
    try {
      const res = await apiRequest<AuthResponse>("POST", "/auth/login", {
        email: email.trim(),
        password,
      });
      await saveToken(res.data.token);
      router.replace(routeForStatus(res.data.user.status));
    } catch (err) {
      const api = asApiError(err);
      if (api.status === 401) {
        setFormError("E-mail ou mot de passe incorrect.");
      } else if (api.status === 429) {
        setFormError("Trop de tentatives. Réessayez dans une minute.");
      } else if (api.status === 422 && api.errors) {
        setErrors({
          email: api.errors.email?.[0],
          password: api.errors.password?.[0],
        });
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

      <View style={styles.logoWrap}>
        <Image
          source={require("../../assets/logo.png")}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="TOGOLOVE VIP Matchmaking"
        />
      </View>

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
            error={errors.email}
          />
          <Field
            label="Mot de passe"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
            autoCapitalize="none"
            error={errors.password}
          />
        </Grid>

        <Link href="/forgot-password" style={styles.forgot}>
          Mot de passe oublié ?
        </Link>

        {formError && <Text style={styles.formError}>{formError}</Text>}

        <ButtonRow>
          <PrimaryButton
            title={loading ? "Connexion..." : "Se connecter"}
            disabled={loading}
            onPress={onLogin}
          />
        </ButtonRow>

        <Text style={styles.bottom}>
          Pas encore de compte ?{" "}
          <Link href="/register" style={styles.link}>
            Créer un compte
          </Link>
        </Text>
      </Card>

      {ENV.USE_MOCKS && (
        <View style={styles.demo}>
          <Text style={styles.demoTitle}>Comptes de démonstration</Text>
          <Text style={styles.demoText}>
            Écrivez le statut avant le @, mot de passe au choix :
          </Text>
          <Text style={styles.demoText}>
            draft@test.com · pending@test.com · approved@test.com ·
            payment_pending@test.com · active@test.com · rejected@test.com ·
            suspended@test.com
          </Text>
          <Text style={styles.demoText}>
            Mot de passe « wrongpass » = erreur de connexion.
          </Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: fonts.sans, color: light.pageGold, fontSize: 15 },
  logoWrap: { alignItems: "center", marginTop: 8 },
  logo: { width: 150, height: 150 },
  forgot: {
    fontFamily: fonts.sansSemiBold,
    alignSelf: "flex-end",
    color: light.goldDark,
    fontSize: 13,
    marginTop: 12,
  },
  formError: {
    fontFamily: fonts.sans,
    color: light.error,
    fontSize: 13,
    marginTop: 14,
  },
  bottom: {
    fontFamily: fonts.sans,
    color: light.textMuted,
    fontSize: 13,
    textAlign: "center",
    marginTop: 20,
  },
  link: { fontFamily: fonts.sansBold, color: light.goldDark },
  demo: { marginTop: 20, gap: 4 },
  demoTitle: {
    fontFamily: fonts.sansBold,
    color: light.pageGold,
    fontSize: 12,
  },
  demoText: {
    fontFamily: fonts.sans,
    color: light.pageMuted,
    fontSize: 11,
    lineHeight: 16,
  },
});
