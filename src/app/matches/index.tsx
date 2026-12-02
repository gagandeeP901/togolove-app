import { Ionicons } from "@expo/vector-icons";
import { Link, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { apiRequest, asApiError } from "../../api/client";
import {
  ButtonRow,
  Card,
  PageTitle,
  Screen,
  SecondaryButton,
} from "../../components/ui";
import { fonts, light } from "../../config/theme";
import type { Match } from "../../types/matches";
import { formatDate, LOOKING_LABEL } from "../../types/matches";

function badgeFor(m: Match) {
  if (m.status === "both_accepted") return { text: "Confirmée", kind: "done" };
  if (m.my_consent === "accepted")
    return { text: "Réponse envoyée", kind: "sent" };
  return { text: "À répondre", kind: "todo" };
}

export default function Matches() {
  const router = useRouter();
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await apiRequest<{ data: Match[] }>("GET", "/me/matches");
      setMatches(res.data);
      setError(null);
    } catch (err) {
      setError(asApiError(err).message);
    }
  }, []);

  // reload every time the screen comes back into focus
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen>
      <View style={styles.topRow}>
        <Link href="/" replace style={styles.back}>
          ← Accueil
        </Link>
        <Pressable
          style={styles.settingsBtn}
          accessibilityRole="button"
          accessibilityLabel="Réglages"
          onPress={() => router.push("/settings")}
        >
          <Ionicons name="settings-outline" size={18} color={light.pageGold} />
          <Text style={styles.back}>Réglages</Text>
        </Pressable>
      </View>

      <PageTitle subtitle="Les propositions de l’équipe TOGOLOVE">
        Mes mises en relation
      </PageTitle>

      {error && (
        <Card>
          <Text style={styles.muted}>{error}</Text>
          <ButtonRow>
            <SecondaryButton title="Réessayer" onPress={load} />
          </ButtonRow>
        </Card>
      )}

      {!error && matches === null && (
        <Card>
          <Text style={styles.muted}>Chargement...</Text>
        </Card>
      )}

      {!error && matches !== null && matches.length === 0 && (
        <Card>
          <Text style={styles.emptyTitle}>
            Aucune proposition pour le moment
          </Text>
          <Text style={styles.muted}>
            L’équipe TOGOLOVE vous préviendra dès qu’une mise en relation vous
            sera proposée.
          </Text>
        </Card>
      )}

      {matches?.map((m) => {
        const p = m.partner;
        const badge = badgeFor(m);
        if (!p) {
          return (
            <View key={m.id} style={styles.card}>
              <Text style={styles.muted}>
                Cette mise en relation n’est plus disponible.
              </Text>
            </View>
          );
        }
        return (
          <Pressable
            key={m.id}
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: "/matches/[id]",
                params: { id: String(m.id) },
              })
            }
          >
            <View style={styles.row}>
              <Text style={styles.name}>
                {p.first_name}, {p.age} ans
              </Text>
              <View
                style={[
                  styles.badge,
                  badge.kind === "todo" && styles.badgeTodo,
                  badge.kind === "sent" && styles.badgeSent,
                  badge.kind === "done" && styles.badgeDone,
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    badge.kind === "todo" && styles.badgeTextTodo,
                  ]}
                >
                  {badge.text}
                </Text>
              </View>
            </View>

            <Text style={styles.line}>
              {p.city} · {p.country_of_residence}
            </Text>
            <Text style={styles.line}>{p.profession}</Text>
            <Text style={styles.line}>
              Recherche : {LOOKING_LABEL[p.looking_for]}
            </Text>

            {m.status === "awaiting_consent" &&
              m.my_consent === "pending" &&
              m.expires_at && (
                <Text style={styles.deadline}>
                  À répondre avant le {formatDate(m.expires_at)}
                </Text>
              )}
            {m.status === "awaiting_consent" && m.my_consent === "accepted" && (
              <Text style={styles.deadline}>
                Vous avez accepté. Nous vous informerons de la suite.
              </Text>
            )}
          </Pressable>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingsBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  back: { color: light.pageGold, fontSize: 15 },
  muted: {
    color: light.textMuted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },
  emptyTitle: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: light.text,
    textAlign: "center",
    marginBottom: 8,
  },
  card: {
    backgroundColor: light.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: light.border,
    padding: 18,
    marginTop: 14,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  name: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: light.text,
    flexShrink: 1,
  },
  line: { color: light.text, fontSize: 14, marginTop: 6 },
  deadline: {
    color: light.goldDark,
    fontSize: 12,
    marginTop: 12,
    fontWeight: "600",
  },
  badge: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: light.border,
  },
  badgeTodo: { backgroundColor: light.gold, borderColor: light.gold },
  badgeSent: { backgroundColor: light.white, borderColor: light.gold },
  badgeDone: { backgroundColor: light.goldSoft, borderColor: light.goldSoft },
  badgeText: { color: light.goldDark, fontSize: 11, fontWeight: "700" },
  badgeTextTodo: { color: light.onGold },
});
