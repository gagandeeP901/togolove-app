import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { apiRequest } from "../api/client";
import {
  ButtonRow,
  Card,
  PageTitle,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from "../components/ui";
import { ENV } from "../config/env";
import { fonts, light } from "../config/theme";

type StatusData = {
  status: string;
  submitted_at: string | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
  can_pay: boolean;
};
type StatusResponse = { data: StatusData };
type ConfigResponse = {
  data: { fee_amount: number; fee_currency: string; support_email: string };
};

type StepState = "done" | "current" | "todo" | "failed";
type Step = { label: string; state: StepState };

const DEMO_OPTIONS = [
  { value: "pending", label: "En attente" },
  { value: "approved", label: "Approuvée" },
  { value: "payment_pending", label: "Paiement en cours" },
  { value: "active", label: "Active" },
  { value: "rejected", label: "Refusée" },
  { value: "suspended", label: "Suspendue" },
];

const BASE: Step[] = [
  { label: "Profil complété", state: "done" },
  { label: "Photos envoyées", state: "done" },
  { label: "Candidature envoyée", state: "done" },
];

function timelineFor(status: string): Step[] {
  switch (status) {
    case "pending":
      return [
        ...BASE,
        { label: "Examen en cours", state: "current" },
        { label: "Décision", state: "todo" },
      ];
    case "approved":
      return [
        ...BASE,
        { label: "Candidature approuvée", state: "done" },
        { label: "Paiement", state: "current" },
        { label: "Membre actif", state: "todo" },
      ];
    case "payment_pending":
      return [
        ...BASE,
        { label: "Candidature approuvée", state: "done" },
        { label: "Paiement en cours", state: "current" },
        { label: "Membre actif", state: "todo" },
      ];
    case "active":
      return [
        ...BASE,
        { label: "Candidature approuvée", state: "done" },
        { label: "Paiement reçu", state: "done" },
        { label: "Membre actif", state: "done" },
      ];
    case "rejected":
      return [...BASE, { label: "Candidature refusée", state: "failed" }];
    default:
      return [];
  }
}

function money(n: number) {
  return `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} FCFA`;
}

function infoFor(status: string, fee: number | null, supportEmail: string) {
  switch (status) {
    case "pending":
      return {
        title: "En attente",
        text: "Votre candidature est en cours d’examen par l’équipe TOGOLOVE. Vous serez informé(e) dès qu’une décision sera prise.",
      };
    case "approved":
      return {
        title: "Candidature approuvée",
        text: `Félicitations ! Pour activer votre adhésion, réglez les frais d’inscription uniques${
          fee ? ` de ${money(fee)}` : ""
        }.`,
      };
    case "payment_pending":
      return {
        title: "Paiement en cours",
        text: "Nous attendons la confirmation de votre paiement. Cela peut prendre quelques instants.",
      };
    case "active":
      return {
        title: "Adhésion active",
        text: "Votre adhésion est active. Vous serez notifié(e) lorsqu’une mise en relation vous sera proposée.",
      };
    case "rejected":
      return {
        title: "Candidature refusée",
        text: "Nous sommes désolés, votre candidature n’a pas été retenue.",
      };
    case "suspended":
      return {
        title: "Compte suspendu",
        text: `Votre compte est suspendu.${
          supportEmail ? ` Contactez le support : ${supportEmail}.` : ""
        }`,
      };
    default:
      return { title: "Statut", text: `Statut : ${status}` };
  }
}

function demoData(status: string): StatusData {
  return {
    status,
    submitted_at: "2026-11-30T10:15:00Z",
    reviewed_at: status === "pending" ? null : "2026-12-01T09:00:00Z",
    rejection_reason:
      status === "rejected"
        ? "Les photos fournies ne permettent pas de vérifier votre identité."
        : null,
    can_pay: status === "approved",
  };
}

export default function Status() {
  const router = useRouter();
  const [live, setLive] = useState<StatusData | null>(null);
  const [demo, setDemo] = useState<string | null>(null);
  const [fee, setFee] = useState<number | null>(null);
  const [supportEmail, setSupportEmail] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [checking, setChecking] = useState(false);

  async function loadStatus() {
    try {
      const res = await apiRequest<StatusResponse>(
        "GET",
        "/application/status",
      );
      setLive(res.data);
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }

  useEffect(() => {
    loadStatus();
    apiRequest<ConfigResponse>("GET", "/config")
      .then((res) => {
        setFee(res.data.fee_amount);
        setSupportEmail(res.data.support_email);
      })
      .catch(() => {});
  }, []);

  // Contract §12B: draft goes to the wizard, active goes to the matches
  useEffect(() => {
    if (live?.status === "draft") router.replace("/application");
    if (live?.status === "active") router.replace("/matches");
  }, [live, router]);

  async function onCheckPayment() {
    setChecking(true);
    await loadStatus();
    setChecking(false);
  }

  const data = demo ? demoData(demo) : live;
  const info = data ? infoFor(data.status, fee, supportEmail) : null;
  const steps = data ? timelineFor(data.status) : [];

  return (
    <Screen>
      <View style={styles.topBar}>
        <Link href="/" replace style={styles.back}>
          ← Accueil
        </Link>
        <Link href="/settings" asChild>
          <Pressable
            style={styles.settingsBtn}
            accessibilityRole="link"
            accessibilityLabel="Réglages"
          >
            <Ionicons
              name="settings-outline"
              size={18}
              color={light.pageGold}
            />
            <Text style={styles.back}>Réglages</Text>
          </Pressable>
        </Link>
      </View>

      <PageTitle>Votre candidature</PageTitle>

      {ENV.USE_MOCKS && (
        <View style={styles.demo}>
          <Text style={styles.demoLabel}>Aperçu (démo) :</Text>
          <View style={styles.demoChips}>
            {DEMO_OPTIONS.map((o) => {
              const on = demo === o.value;
              return (
                <Pressable
                  key={o.value}
                  style={[styles.demoChip, on && styles.demoChipOn]}
                  onPress={() => setDemo(o.value)}
                >
                  <Text
                    style={[styles.demoChipText, on && styles.demoChipTextOn]}
                  >
                    {o.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      <Card>
        {!data && !loadError && <Text style={styles.muted}>Chargement...</Text>}

        {!data && loadError && (
          <Text style={styles.muted}>
            Impossible de charger le statut. Vérifiez votre connexion.
          </Text>
        )}

        {data && info && (
          <>
            <Text style={styles.statusTitle}>{info.title}</Text>
            <Text style={styles.sub}>{info.text}</Text>

            {data.status === "rejected" && data.rejection_reason && (
              <View style={styles.reasonBox}>
                <Text style={styles.reasonLabel}>Motif</Text>
                <Text style={styles.reasonText}>{data.rejection_reason}</Text>
              </View>
            )}

            {steps.length > 0 && (
              <View style={styles.timeline}>
                {steps.map((step, i) => (
                  <View key={step.label}>
                    <View style={styles.row}>
                      <View
                        style={[
                          styles.circle,
                          step.state === "done" && styles.circleDone,
                          step.state === "current" && styles.circleCurrent,
                          step.state === "failed" && styles.circleFailed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.circleText,
                            step.state === "done" && styles.circleTextDone,
                            step.state === "failed" && styles.circleTextFailed,
                          ]}
                        >
                          {step.state === "done"
                            ? "✓"
                            : step.state === "failed"
                              ? "✕"
                              : step.state === "current"
                                ? "…"
                                : ""}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.label,
                          step.state === "todo" && styles.labelOff,
                        ]}
                      >
                        {step.label}
                      </Text>
                    </View>
                    {i < steps.length - 1 && (
                      <View
                        style={[
                          styles.line,
                          step.state === "done" && styles.lineDone,
                        ]}
                      />
                    )}
                  </View>
                ))}
              </View>
            )}

            {data.status === "approved" && data.can_pay && (
              <ButtonRow>
                <PrimaryButton
                  title={fee ? `Payer ${money(fee)}` : "Payer"}
                  onPress={() => router.push("/payment")}
                />
              </ButtonRow>
            )}

            {data.status === "payment_pending" && (
              <ButtonRow>
                <SecondaryButton
                  title={checking ? "Vérification..." : "Vérifier le paiement"}
                  onPress={onCheckPayment}
                />
              </ButtonRow>
            )}
          </>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: fonts.sans, color: light.pageGold, fontSize: 15 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingsBtn: { flexDirection: "row", alignItems: "center", gap: 6 },

  demo: { marginTop: 4 },
  demoLabel: {
    fontFamily: fonts.sans,
    color: light.pageMuted,
    fontSize: 12,
    marginBottom: 8,
  },
  demoChips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  demoChip: {
    borderWidth: 1,
    borderColor: light.pageGold,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  demoChipOn: { backgroundColor: light.pageGold },
  demoChipText: { fontFamily: fonts.sans, color: light.pageGold, fontSize: 12 },
  demoChipTextOn: { fontFamily: fonts.sansBold, color: light.onGold },

  muted: {
    fontFamily: fonts.sans,
    color: light.textMuted,
    textAlign: "center",
  },
  statusTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: light.text,
    textAlign: "center",
  },
  sub: {
    fontFamily: fonts.sans,
    color: light.text,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginTop: 10,
  },

  reasonBox: {
    backgroundColor: light.errorBg,
    borderWidth: 1,
    borderColor: light.error,
    borderRadius: 12,
    padding: 14,
    marginTop: 18,
  },
  reasonLabel: {
    fontFamily: fonts.sansBold,
    color: light.error,
    fontSize: 12,
    marginBottom: 4,
  },
  reasonText: {
    fontFamily: fonts.sans,
    color: light.text,
    fontSize: 14,
    lineHeight: 20,
  },

  timeline: { marginTop: 26, paddingHorizontal: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 16 },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: light.border,
    backgroundColor: light.white,
    alignItems: "center",
    justifyContent: "center",
  },
  circleDone: { backgroundColor: light.gold, borderColor: light.gold },
  circleCurrent: { borderColor: light.gold },
  circleFailed: { backgroundColor: light.error, borderColor: light.error },
  circleText: {
    fontFamily: fonts.sansBold,
    color: light.goldDark,
    fontSize: 15,
  },
  circleTextDone: { color: light.onGold },
  circleTextFailed: { color: light.white },
  label: { fontFamily: fonts.sans, color: light.text, fontSize: 15 },
  labelOff: { color: light.textMuted },
  line: {
    width: 2,
    height: 22,
    backgroundColor: light.border,
    marginLeft: 15,
  },
  lineDone: { backgroundColor: light.gold },
});
