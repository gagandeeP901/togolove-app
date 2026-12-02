import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { apiRequest } from "../api/client";
import { clearToken } from "../auth/session";
import { Card, PageTitle, Screen } from "../components/ui";
import { fonts, light } from "../config/theme";

// Pages of the TOGOLOVE website (made by the other developer)
const SITE = "https://togolove-cahr.vercel.app";
const LEGAL = [
  { label: "Conditions d’utilisation", url: `${SITE}/conditions` },
  { label: "Politique de confidentialité", url: `${SITE}/confidentialite` },
  { label: "Politique de remboursement", url: `${SITE}/remboursement` },
];

type ConfigResponse = { data: { support_email: string } };

function RowItem(props: {
  label: string;
  sub?: string;
  onPress: () => void;
  danger?: boolean;
  last?: boolean;
  right?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={props.onPress}
      style={[styles.row, props.last && styles.rowLast]}
    >
      <View style={styles.rowLeft}>
        <Text style={[styles.rowText, props.danger && styles.rowDanger]}>
          {props.label}
        </Text>
        {props.sub ? <Text style={styles.rowSub}>{props.sub}</Text> : null}
      </View>
      <Text style={styles.chevron}>{props.right ?? "›"}</Text>
    </Pressable>
  );
}

export default function Settings() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [supportEmail, setSupportEmail] = useState<string | null>(null);
  const version = Constants.expoConfig?.version ?? "1.0.0";

  // Support e-mail comes from GET /config (contract rule 11)
  useEffect(() => {
    apiRequest<ConfigResponse>("GET", "/config")
      .then((res) => setSupportEmail(res.data.support_email))
      .catch(() => {});
  }, []);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  async function logout() {
    if (busy) return;
    setBusy(true);
    try {
      await apiRequest("POST", "/auth/logout");
    } catch {
      // even if the server cannot be reached, the user is logged out on this device
    }
    await clearToken();
    router.replace("/");
  }

  return (
    <Screen>
      <Pressable onPress={goBack} accessibilityRole="button">
        <Text style={styles.back}>← Retour</Text>
      </Pressable>

      <PageTitle>Réglages</PageTitle>

      <Card>
        <Text style={styles.section}>Informations légales</Text>
        {LEGAL.map((l, i) => (
          <RowItem
            key={l.url}
            label={l.label}
            last={i === LEGAL.length - 1}
            onPress={() => Linking.openURL(l.url)}
          />
        ))}
      </Card>

      <Card>
        <Text style={styles.section}>Assistance</Text>
        <RowItem
          label="Signaler un problème"
          last={!supportEmail}
          onPress={() => router.push("/report")}
        />
        {supportEmail ? (
          <RowItem
            label="Écrire au support"
            sub={supportEmail}
            last
            onPress={() => Linking.openURL(`mailto:${supportEmail}`)}
          />
        ) : null}
      </Card>

      <Card>
        <Text style={styles.section}>Compte</Text>
        <RowItem
          label={busy ? "Déconnexion..." : "Se déconnecter"}
          right=""
          onPress={logout}
        />
        <RowItem
          label="Supprimer mon compte"
          danger
          last
          onPress={() => router.push("/delete-account")}
        />
      </Card>

      <View style={styles.footer}>
        <Text style={styles.version}>TOGOLOVE · Version {version}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: fonts.sans, color: light.pageGold, fontSize: 15 },
  section: {
    fontFamily: fonts.serif,
    fontSize: 18,
    color: light.text,
    marginBottom: 4,
  },
  row: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: light.border,
    paddingVertical: 6,
    gap: 10,
  },
  rowLast: { borderBottomWidth: 0 },
  rowLeft: { flexShrink: 1 },
  rowText: { fontFamily: fonts.sans, fontSize: 15, color: light.text },
  rowSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: light.textMuted,
    marginTop: 2,
  },
  rowDanger: { fontFamily: fonts.sansSemiBold, color: "#B3261E" },
  chevron: { fontFamily: fonts.sans, fontSize: 20, color: light.textMuted },
  footer: { alignItems: "center", marginTop: 24 },
  version: { fontFamily: fonts.sans, fontSize: 12, color: light.pageMuted },
});
