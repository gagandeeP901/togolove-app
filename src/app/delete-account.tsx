import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { apiRequest, asApiError } from "../api/client";
import { clearToken } from "../auth/session";
import {
    ButtonRow,
    Card,
    Field,
    Grid,
    PageTitle,
    PrimaryButton,
    Screen,
    SecondaryButton,
} from "../components/ui";
import { ENV } from "../config/env";
import { fonts, light } from "../config/theme";

const DANGER = "#B3261E";

function DangerButton(props: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={props.disabled}
      onPress={props.onPress}
      style={[styles.danger, props.disabled && styles.dangerOff]}
    >
      <Text style={styles.dangerText}>{props.title}</Text>
    </Pressable>
  );
}

// Contract §9 / rule 9: POST /me/delete-request { password } -> 202
export default function DeleteAccount() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/settings");
  }

  function onContinue() {
    setFormError(null);
    if (!password) {
      setPasswordError("Ce champ est obligatoire.");
      return;
    }
    setPasswordError(null);
    setConfirming(true);
  }

  async function onDelete() {
    setSending(true);
    setFormError(null);
    try {
      await apiRequest("POST", "/me/delete-request", { password });
      // The account is being deleted: forget the token on this device
      await clearToken();
      setDone(true);
    } catch (err) {
      const api = asApiError(err);
      setConfirming(false);
      if (api.errors?.password) {
        setPasswordError(api.errors.password[0]);
      } else if (api.status === 429) {
        setFormError("Trop de tentatives. Réessayez dans une minute.");
      } else {
        setFormError(api.message);
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <Screen>
      {!done && (
        <Pressable onPress={goBack} accessibilityRole="button">
          <Text style={styles.back}>← Réglages</Text>
        </Pressable>
      )}

      <PageTitle>Supprimer mon compte</PageTitle>

      {done ? (
        <Card>
          <Text style={styles.okTitle}>Demande enregistrée</Text>
          <Text style={styles.text}>
            Votre demande de suppression a bien été enregistrée. Vos données et
            vos photos seront supprimées après un court délai. Vous avez été
            déconnecté(e).
          </Text>
          <ButtonRow>
            <PrimaryButton
              title="Retour à l’accueil"
              onPress={() => router.replace("/")}
            />
          </ButtonRow>
        </Card>
      ) : (
        <Card>
          <Text style={styles.text}>
            Cette action est définitive. Vos données et vos photos seront
            supprimées après un court délai.
          </Text>

          <Grid>
            <Field
              label="Mot de passe"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              placeholder="••••••••"
              hint="Entrez votre mot de passe pour confirmer."
              error={passwordError ?? undefined}
            />
          </Grid>

          {formError ? <Text style={styles.error}>{formError}</Text> : null}

          {!confirming && (
            <ButtonRow>
              <SecondaryButton title="Annuler" onPress={goBack} />
              <PrimaryButton title="Continuer" onPress={onContinue} />
            </ButtonRow>
          )}

          {confirming && (
            <View style={styles.confirmBox}>
              <Text style={styles.confirmText}>
                Êtes-vous sûr(e) de vouloir supprimer votre compte ? Cette
                action est définitive.
              </Text>
              <ButtonRow>
                <SecondaryButton
                  title="Non, revenir"
                  onPress={() => setConfirming(false)}
                />
                <DangerButton
                  title={sending ? "Suppression..." : "Oui, supprimer"}
                  disabled={sending}
                  onPress={onDelete}
                />
              </ButtonRow>
            </View>
          )}

          {ENV.USE_MOCKS && (
            <Text style={styles.demo}>
              Démo : le mot de passe « wrongpass » simule une erreur.
            </Text>
          )}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: fonts.sans, color: light.pageGold, fontSize: 15 },
  text: {
    fontFamily: fonts.sans,
    color: light.text,
    fontSize: 14,
    lineHeight: 22,
  },
  okTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: light.text,
    textAlign: "center",
    marginBottom: 10,
  },
  error: {
    fontFamily: fonts.sans,
    color: light.error,
    fontSize: 13,
    marginTop: 14,
  },
  confirmBox: {
    backgroundColor: light.errorBg,
    borderWidth: 1,
    borderColor: light.error,
    borderRadius: 12,
    padding: 14,
    marginTop: 18,
  },
  confirmText: {
    fontFamily: fonts.sans,
    color: light.text,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  danger: {
    flexGrow: 1,
    backgroundColor: DANGER,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  dangerOff: { opacity: 0.5 },
  dangerText: {
    fontFamily: fonts.sansBold,
    color: light.white,
    fontSize: 15,
  },
  demo: {
    fontFamily: fonts.sans,
    color: light.textMuted,
    fontSize: 11,
    marginTop: 16,
  },
});
