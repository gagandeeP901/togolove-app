import { Link, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { apiRequest, asApiError } from "../../api/client";
import { routeForStatus } from "../../auth/routing";
import {
  ButtonRow,
  Card,
  PageTitle,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from "../../components/ui";
import { ENV } from "../../config/env";
import { fonts, light } from "../../config/theme";
import { setMockPaymentOutcome } from "../../mocks";

// Contract §8: deep link used as return_url for the mobile app
const RETURN_URL = "togolove://payment/return";

type PaymentStatus = "pending" | "paid" | "failed" | "cancelled" | "refunded";
type InitiateResponse = {
  data: {
    payment_id: number;
    amount: number;
    currency: string;
    status: PaymentStatus;
    checkout_url: string;
  };
};
type PaymentResponse = {
  data: {
    payment_id: number;
    amount: number;
    currency: string;
    status: PaymentStatus;
    paid_at?: string;
  };
};
type ConfigResponse = { data: { fee_amount: number } };
type MeResponse = { data: { status: string } };

type Phase = "idle" | "starting" | "waiting" | "paid" | "failed" | "cancelled";

function money(n: number) {
  return `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} FCFA`;
}

export default function Payment() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [paymentId, setPaymentId] = useState<number | null>(null);
  const [fee, setFee] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<ConfigResponse>("GET", "/config")
      .then((res) => setFee(res.data.fee_amount))
      .catch(() => {});
  }, []);

  // The app NEVER decides that a payment succeeded: it only reads the status
  // returned by the API (set by the provider webhook on the server).
  const checkPayment = useCallback(async (id: number) => {
    try {
      const res = await apiRequest<PaymentResponse>("GET", `/payments/${id}`);
      const s = res.data.status;
      if (s === "paid") setPhase("paid");
      else if (s === "failed") setPhase("failed");
      else if (s === "cancelled") setPhase("cancelled");
    } catch {
      // network problem: keep waiting, the next poll will retry
    }
  }, []);

  // Poll every 3 seconds (max ~2 minutes) while waiting
  useEffect(() => {
    if (phase !== "waiting" || paymentId === null) return;
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      checkPayment(paymentId);
      if (tries >= 40) clearInterval(timer);
    }, 3000);
    return () => clearInterval(timer);
  }, [phase, paymentId, checkPayment]);

  async function onPay() {
    setMessage(null);
    setPhase("starting");
    try {
      const res = await apiRequest<InitiateResponse>(
        "POST",
        "/payments/initiate",
        { return_url: RETURN_URL, platform: "mobile" },
      );
      setPaymentId(res.data.payment_id);
      setPhase("waiting");

      if (!ENV.USE_MOCKS) {
        try {
          await WebBrowser.openAuthSessionAsync(
            res.data.checkout_url,
            RETURN_URL,
          );
        } catch {
          // browser could not open: the user can retry with "Vérifier"
        }
        await checkPayment(res.data.payment_id);
      }
    } catch (err) {
      const api = asApiError(err);
      setPhase("idle");
      setMessage(
        api.status === 403
          ? "Le paiement n’est pas encore disponible pour votre compte."
          : api.message,
      );
    }
  }

  async function onContinue() {
    try {
      const me = await apiRequest<MeResponse>("GET", "/auth/me");
      router.replace(routeForStatus(me.data.status));
    } catch {
      router.replace("/status");
    }
  }

  function retry() {
    setPaymentId(null);
    setMessage(null);
    setPhase("idle");
  }

  function simulate(outcome: "paid" | "failed" | "cancelled") {
    setMockPaymentOutcome(outcome);
    if (paymentId !== null) checkPayment(paymentId);
  }

  const amountText = fee ? money(fee) : "";

  return (
    <Screen>
      <Link href="/status" replace style={styles.back}>
        ← Retour
      </Link>

      <PageTitle>Paiement</PageTitle>

      <Card>
        {(phase === "idle" || phase === "starting") && (
          <View>
            <Text style={styles.label}>Frais d’inscription</Text>
            <Text style={styles.amount}>{amountText || "…"}</Text>
            <Text style={styles.text}>
              Paiement unique. Vous serez redirigé(e) vers la page de paiement
              de notre prestataire, puis vous reviendrez dans l’application.
            </Text>

            {message && <Text style={styles.error}>{message}</Text>}

            <ButtonRow>
              <PrimaryButton
                title={
                  phase === "starting"
                    ? "Préparation..."
                    : amountText
                      ? `Payer ${amountText}`
                      : "Payer"
                }
                disabled={phase === "starting"}
                onPress={onPay}
              />
            </ButtonRow>
          </View>
        )}

        {phase === "waiting" && (
          <View>
            <ActivityIndicator color={light.gold} size="large" />
            <Text style={styles.title}>Paiement en cours</Text>
            <Text style={styles.text}>
              Nous attendons la confirmation de votre paiement. Cela peut
              prendre quelques instants.
            </Text>

            <ButtonRow>
              <SecondaryButton
                title="Vérifier le paiement"
                onPress={() => paymentId !== null && checkPayment(paymentId)}
              />
            </ButtonRow>

            {ENV.USE_MOCKS && (
              <View style={styles.demo}>
                <Text style={styles.demoLabel}>
                  Simulation (démo) : résultat du prestataire
                </Text>
                <View style={styles.demoChips}>
                  <Pressable
                    style={styles.demoChip}
                    onPress={() => simulate("paid")}
                  >
                    <Text style={styles.demoChipText}>Payé</Text>
                  </Pressable>
                  <Pressable
                    style={styles.demoChip}
                    onPress={() => simulate("failed")}
                  >
                    <Text style={styles.demoChipText}>Échoué</Text>
                  </Pressable>
                  <Pressable
                    style={styles.demoChip}
                    onPress={() => simulate("cancelled")}
                  >
                    <Text style={styles.demoChipText}>Annulé</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        )}

        {phase === "paid" && (
          <View>
            <View style={styles.okCircle}>
              <Text style={styles.okTick}>✓</Text>
            </View>
            <Text style={styles.title}>Paiement confirmé</Text>
            <Text style={styles.text}>
              Merci ! Votre adhésion est active. Vous serez notifié(e)
              lorsqu’une mise en relation vous sera proposée.
            </Text>
            <ButtonRow>
              <PrimaryButton title="Continuer" onPress={onContinue} />
            </ButtonRow>
          </View>
        )}

        {(phase === "failed" || phase === "cancelled") && (
          <View>
            <View style={styles.failCircle}>
              <Text style={styles.failTick}>✕</Text>
            </View>
            <Text style={styles.title}>
              {phase === "failed"
                ? "Le paiement a échoué"
                : "Le paiement a été annulé"}
            </Text>
            <Text style={styles.text}>
              Aucun montant n’a été validé. Vous pouvez réessayer quand vous le
              souhaitez.
            </Text>
            <ButtonRow>
              <PrimaryButton title="Réessayer" onPress={retry} />
            </ButtonRow>
          </View>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: fonts.sans, color: light.pageGold, fontSize: 15 },
  label: {
    fontFamily: fonts.sans,
    color: light.textMuted,
    fontSize: 13,
    textAlign: "center",
  },
  amount: {
    fontFamily: fonts.serif,
    fontSize: 36,
    color: light.text,
    textAlign: "center",
    marginTop: 6,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: light.text,
    textAlign: "center",
    marginTop: 14,
  },
  text: {
    fontFamily: fonts.sans,
    color: light.text,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginTop: 12,
  },
  error: {
    fontFamily: fonts.sans,
    color: light.error,
    fontSize: 13,
    textAlign: "center",
    marginTop: 14,
  },
  okCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: light.gold,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  okTick: { fontFamily: fonts.sansBold, color: light.onGold, fontSize: 28 },
  failCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: light.error,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  failTick: { fontFamily: fonts.sansBold, color: light.white, fontSize: 26 },
  demo: {
    marginTop: 22,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: light.border,
  },
  demoLabel: {
    fontFamily: fonts.sans,
    color: light.textMuted,
    fontSize: 12,
    marginBottom: 8,
  },
  demoChips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  demoChip: {
    borderWidth: 1,
    borderColor: light.gold,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  demoChipText: {
    fontFamily: fonts.sansSemiBold,
    color: light.goldDark,
    fontSize: 12,
  },
});
