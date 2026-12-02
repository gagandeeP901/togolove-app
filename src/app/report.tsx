import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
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

// Contract §11: POST /support/report  { subject (max 150), message (max 2000) }
const SUBJECT_MAX = 150;
const MESSAGE_MAX = 2000;

export default function Report() {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/settings");
  }

  async function send() {
    const e: Record<string, string> = {};
    if (!subject.trim()) e.subject = "Ce champ est obligatoire.";
    if (!message.trim()) e.message = "Ce champ est obligatoire.";
    setErrors(e);
    setFormError(null);
    if (Object.keys(e).length > 0) return;

    setSending(true);
    try {
      await apiRequest("POST", "/support/report", {
        subject: subject.trim(),
        message: message.trim(),
      });
      setSent(true);
    } catch (err) {
      const api = asApiError(err);
      if (api.errors) {
        setErrors({
          ...(api.errors.subject ? { subject: api.errors.subject[0] } : {}),
          ...(api.errors.message ? { message: api.errors.message[0] } : {}),
        });
      } else {
        setFormError(api.message);
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <Screen>
      <Pressable onPress={goBack} accessibilityRole="button">
        <Text style={styles.back}>← Réglages</Text>
      </Pressable>

      <PageTitle>Signaler un problème</PageTitle>

      {sent ? (
        <Card>
          <Text style={styles.okTitle}>Merci !</Text>
          <Text style={styles.okText}>
            Votre message a bien été envoyé. Notre équipe vous répondra dès que
            possible.
          </Text>
          <ButtonRow>
            <PrimaryButton title="Retour aux réglages" onPress={goBack} />
          </ButtonRow>
        </Card>
      ) : (
        <Card>
          <Text style={styles.intro}>
            Décrivez le problème rencontré. Ne mentionnez pas votre mot de
            passe.
          </Text>

          <Grid>
            <Field
              label="Objet"
              value={subject}
              onChangeText={setSubject}
              maxLength={SUBJECT_MAX}
              error={errors.subject}
            />
            <Field
              label="Message"
              value={message}
              onChangeText={setMessage}
              maxLength={MESSAGE_MAX}
              multiline
              numberOfLines={6}
              style={styles.multiline}
              error={errors.message}
              hint={`${message.length} / ${MESSAGE_MAX}`}
            />
          </Grid>

          {formError ? <Text style={styles.error}>{formError}</Text> : null}

          <ButtonRow>
            <PrimaryButton
              title={sending ? "Envoi..." : "Envoyer"}
              disabled={sending}
              onPress={send}
            />
          </ButtonRow>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: fonts.sans, color: light.pageGold, fontSize: 15 },
  intro: {
    fontFamily: fonts.sans,
    color: light.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  multiline: { minHeight: 150, textAlignVertical: "top" },
  error: {
    fontFamily: fonts.sans,
    color: light.error,
    fontSize: 13,
    marginTop: 14,
  },
  okTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: light.text,
    textAlign: "center",
  },
  okText: {
    fontFamily: fonts.sans,
    color: light.text,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginTop: 10,
  },
});
