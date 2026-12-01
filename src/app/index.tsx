import { useRouter } from "expo-router";
import {
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors } from "../config/theme";

export default function Welcome() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.top}>
        <Image
          source={require("../../assets/logo.png")}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="TOGOLOVE VIP Matchmaking"
        />
      </View>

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
    paddingVertical: 40,
  },
  top: { flex: 1, alignItems: "center", justifyContent: "center" },
  logo: { width: "100%", maxWidth: 360, aspectRatio: 1 },
  bottom: { gap: 14, width: "100%", maxWidth: 480, alignSelf: "center" },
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
