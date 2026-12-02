import { Link, useLocalSearchParams, useRouter } from "expo-router";
import * as ScreenCapture from "expo-screen-capture";
import { useCallback, useEffect, useState } from "react";
import {
  Image,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { apiRequest, asApiError } from "../../api/client";
import {
  ButtonRow,
  Card,
  PageTitle,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from "../../components/ui";
import { fonts, light } from "../../config/theme";
import type { Match } from "../../types/matches";
import { formatDate, LOOKING_LABEL } from "../../types/matches";

export default function MatchDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [match, setMatch] = useState<Match | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<"accepted" | "declined" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await apiRequest<{ data: Match }>("GET", `/me/matches/${id}`);
      setMatch(res.data);
      setLoadError(null);
    } catch (err) {
      const api = asApiError(err);
      setLoadError(
        api.status === 404 ? "Mise en relation introuvable." : api.message,
      );
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmed = match?.status === "both_accepted";

  // Signed photo URLs last 5 minutes: fetch the match again before they expire
  useEffect(() => {
    if (!confirmed) return;
    const timer = setInterval(load, 4 * 60 * 1000);
    return () => clearInterval(timer);
  }, [confirmed, load]);

  // Contract rule 6: block screenshots on screens showing partner photos
  useEffect(() => {
    if (!confirmed || Platform.OS === "web") return;
    ScreenCapture.preventScreenCaptureAsync().catch(() => {});
    return () => {
      ScreenCapture.allowScreenCaptureAsync().catch(() => {});
    };
  }, [confirmed]);

  async function respond(decision: "accepted" | "declined") {
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await apiRequest<{ data: Match }>(
        "POST",
        `/matches/${id}/respond`,
        { decision },
      );
      setMatch(res.data);
      setConfirm(null);
      if (decision === "declined") router.replace("/matches");
    } catch (err) {
      const api = asApiError(err);
      setConfirm(null);
      if (api.status === 409) {
        setMessage(
          api.code === "match_expired"
            ? "Cette mise en relation a expiré."
            : "Vous avez déjà répondu, ou cette mise en relation n’est plus disponible.",
        );
        await load();
      } else {
        setMessage(api.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const p = match?.partner;
  const unavailable =
    !!match &&
    (match.status === "declined" || match.status === "expired" || !p);
  const canRespond =
    match?.status === "awaiting_consent" && match.my_consent === "pending";
  const waitingOther =
    match?.status === "awaiting_consent" && match.my_consent === "accepted";

  return (
    <Screen>
      <Link href="/matches" replace style={styles.back}>
        ← Mes mises en relation
      </Link>

      {!match && !loadError && (
        <Card>
          <Text style={styles.muted}>Chargement...</Text>
        </Card>
      )}

      {loadError && (
        <Card>
          <Text style={styles.muted}>{loadError}</Text>
        </Card>
      )}

      {match && unavailable && (
        <Card>
          <Text style={styles.muted}>
            Cette mise en relation n’est plus disponible.
          </Text>
        </Card>
      )}

      {match && p && !unavailable && (
        <>
          <PageTitle>
            {p.first_name}, {p.age} ans
          </PageTitle>

          <Card>
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Ville</Text>
              <Text style={styles.infoVal}>
                {p.city} · {p.country_of_residence}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Profession</Text>
              <Text style={styles.infoVal}>{p.profession}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Recherche</Text>
              <Text style={styles.infoVal}>{LOOKING_LABEL[p.looking_for]}</Text>
            </View>

            {match.admin_note ? (
              <View style={styles.note}>
                <Text style={styles.noteLabel}>Note de l’équipe TOGOLOVE</Text>
                <Text style={styles.noteText}>{match.admin_note}</Text>
              </View>
            ) : null}

            {match.status === "awaiting_consent" && match.expires_at && (
              <Text style={styles.deadline}>
                À répondre avant le {formatDate(match.expires_at)}
              </Text>
            )}

            {message && <Text style={styles.error}>{message}</Text>}

            {canRespond && confirm === null && (
              <ButtonRow>
                <SecondaryButton
                  title="Refuser"
                  onPress={() => setConfirm("declined")}
                />
                <PrimaryButton
                  title="Accepter"
                  onPress={() => setConfirm("accepted")}
                />
              </ButtonRow>
            )}

            {canRespond && confirm !== null && (
              <View style={styles.confirmBox}>
                <Text style={styles.confirmText}>
                  {confirm === "accepted"
                    ? "Confirmer que vous acceptez cette mise en relation ? Votre réponse est définitive."
                    : "Confirmer que vous refusez cette mise en relation ? Votre réponse est définitive."}
                </Text>
                <ButtonRow>
                  <SecondaryButton
                    title="Annuler"
                    onPress={() => setConfirm(null)}
                  />
                  <PrimaryButton
                    title={submitting ? "Envoi..." : "Confirmer"}
                    disabled={submitting}
                    onPress={() => respond(confirm)}
                  />
                </ButtonRow>
              </View>
            )}

            {waitingOther && (
              <View style={styles.confirmBox}>
                <Text style={styles.confirmText}>
                  Vous avez accepté. Nous vous informerons dès que l’autre
                  personne aura répondu.
                </Text>
              </View>
            )}
          </Card>

          {confirmed && (
            <>
              <Card>
                <Text style={styles.sectionTitle}>
                  Mise en relation confirmée
                </Text>
                <Text style={styles.muted}>
                  Vous avez tous les deux accepté. Voici les photos et les
                  coordonnées.
                </Text>

                <View style={styles.grid}>
                  {[...p.photos]
                    .sort((a, b) => a.slot - b.slot)
                    .map((ph) => (
                      <View key={ph.slot} style={styles.photoWrap}>
                        <Image source={{ uri: ph.url }} style={styles.photo} />
                        <View style={styles.pill}>
                          <Text style={styles.pillText}>Photo {ph.slot}</Text>
                        </View>
                      </View>
                    ))}
                </View>
              </Card>

              {p.contact && (
                <Card>
                  <Text style={styles.sectionTitle}>Coordonnées</Text>
                  <Pressable
                    style={styles.infoRow}
                    onPress={() => Linking.openURL(`tel:${p.contact?.phone}`)}
                  >
                    <Text style={styles.infoKey}>Téléphone</Text>
                    <Text style={styles.link}>{p.contact.phone}</Text>
                  </Pressable>
                  <Pressable
                    style={styles.infoRow}
                    onPress={() =>
                      Linking.openURL(
                        `https://www.tiktok.com/@${p.contact?.tiktok_username}`,
                      )
                    }
                  >
                    <Text style={styles.infoKey}>TikTok</Text>
                    <Text style={styles.link}>
                      @{p.contact.tiktok_username}
                    </Text>
                  </Pressable>
                  <Text style={styles.privacy}>
                    Ces informations sont personnelles : ne les partagez pas.
                  </Text>
                </Card>
              )}
            </>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: fonts.sans, color: light.pageGold, fontSize: 15 },
  muted: {
    fontFamily: fonts.sans,
    color: light.textMuted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },
  sectionTitle: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: light.text,
    textAlign: "center",
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    gap: 12,
  },
  infoKey: { fontFamily: fonts.sans, color: light.textMuted, fontSize: 13 },
  infoVal: {
    fontFamily: fonts.sansSemiBold,
    color: light.text,
    fontSize: 14,
    flexShrink: 1,
    textAlign: "right",
  },
  note: {
    backgroundColor: light.goldSoft,
    borderRadius: 12,
    padding: 14,
    marginTop: 14,
  },
  noteLabel: {
    fontFamily: fonts.sansBold,
    color: light.goldDark,
    fontSize: 12,
    marginBottom: 4,
  },
  noteText: {
    fontFamily: fonts.sans,
    color: light.text,
    fontSize: 14,
    lineHeight: 21,
  },
  deadline: {
    fontFamily: fonts.sansSemiBold,
    color: light.goldDark,
    fontSize: 12,
    marginTop: 14,
  },
  error: {
    fontFamily: fonts.sans,
    color: light.error,
    fontSize: 13,
    marginTop: 14,
  },
  confirmBox: {
    backgroundColor: light.background,
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
  },
  confirmText: {
    fontFamily: fonts.sans,
    color: light.text,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 16 },
  photoWrap: {
    width: "31%",
    aspectRatio: 3 / 4,
    borderRadius: 12,
    overflow: "hidden",
  },
  photo: { width: "100%", height: "100%" },
  pill: {
    position: "absolute",
    left: 6,
    bottom: 6,
    backgroundColor: light.text,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  pillText: {
    fontFamily: fonts.sansSemiBold,
    color: light.white,
    fontSize: 10,
  },
  link: { fontFamily: fonts.sansBold, color: light.goldDark, fontSize: 14 },
  privacy: {
    fontFamily: fonts.sans,
    color: light.textMuted,
    fontSize: 12,
    textAlign: "center",
    marginTop: 14,
  },
});
