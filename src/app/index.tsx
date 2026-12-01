import { useRouter } from "expo-router";
import { Pressable, StatusBar, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../config/theme";

export default function Welcome() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.top}>
        <Text style={styles.heart}>♥</Text>
        <Text style={styles.logo}>TOGOLOVE</Text>
        <Text style={styles.subLogo}>VIP MATCHMAKING</Text>
      </View>

      <Text style={styles.slogan}>
        One Nation. One Connection. A Lifetime of Love.
      </Text>

      <View style={styles.bottom}>
        <Pressable
          style={styles.btnGold}
          onPress={() => router.push("/register")}
        >
          <Text style={styles.btnGoldText}>Créer un compte</Text>
        </Pressable>

        <Pressable
          style={styles.btnOutline}
          onPress={() => router.push("/login")}
        >
          <Text style={styles.btnOutlineText}>Connexion</Text>
        </Pressable>

        <Text style={styles.note}>
          Service privé · Réservé aux Togolais (femmes 23+, hommes 26+)
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 28,
    paddingVertical: 56,
    justifyContent: "space-between",
  },
  top: { alignItems: "center", marginTop: 60 },
  heart: { fontSize: 44, color: colors.gold, marginBottom: 12 },
  logo: {
    fontFamily: fonts.serif,
    fontSize: 40,
    letterSpacing: 6,
    color: colors.gold,
  },
  subLogo: {
    fontSize: 13,
    letterSpacing: 8,
    color: colors.textMuted,
    marginTop: 8,
  },
  slogan: {
    fontFamily: fonts.serif,
    fontSize: 18,
    fontStyle: "italic",
    textAlign: "center",
    color: colors.cream,
    lineHeight: 28,
  },
  bottom: { gap: 14 },
  btnGold: {
    backgroundColor: colors.gold,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  btnGoldText: { color: colors.background, fontSize: 16, fontWeight: "700" },
  btnOutline: {
    borderWidth: 1.5,
    borderColor: colors.gold,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  btnOutlineText: { color: colors.gold, fontSize: 16, fontWeight: "600" },
  note: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: "center",
    marginTop: 6,
  },
});
