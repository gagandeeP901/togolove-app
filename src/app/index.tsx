import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { colors, fonts } from "../config/theme";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>← Retour</Text>
      </Pressable>

      <View style={styles.header}>
        <Text style={styles.heart}>♥</Text>
        <Text style={styles.title}>Connexion</Text>
        <Text style={styles.subtitle}>Heureux de vous revoir</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>E-mail</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="vous@exemple.com"
          placeholderTextColor={colors.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Mot de passe</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
        />

        <Pressable>
          <Text style={styles.link}>Mot de passe oublié ?</Text>
        </Pressable>

        <Pressable
          style={styles.btnGold}
          onPress={() => router.push("/register")}
        >
          <Text style={styles.btnGoldText}>Se connecter</Text>
        </Pressable>

        <Text style={styles.bottomText}>
          Pas encore de compte ?{" "}
          <Text style={styles.linkInline}>Créer un compte</Text>
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 28, paddingVertical: 56 },
  back: { color: colors.gold, fontSize: 15 },
  header: { alignItems: "center", marginTop: 36, marginBottom: 36 },
  heart: { fontSize: 32, color: colors.gold, marginBottom: 8 },
  title: {
    fontFamily: fonts.serif,
    fontSize: 32,
    color: colors.gold,
    letterSpacing: 2,
  },
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: 6 },
  form: { gap: 8 },
  label: { color: colors.cream, fontSize: 13, marginTop: 10 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.goldDark,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 16,
  },
  link: {
    color: colors.gold,
    fontSize: 13,
    textAlign: "right",
    marginTop: 6,
  },
  btnGold: {
    backgroundColor: colors.gold,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 24,
  },
  btnGoldText: { color: colors.background, fontSize: 16, fontWeight: "700" },
  bottomText: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: "center",
    marginTop: 20,
  },
  linkInline: { color: colors.gold, fontWeight: "600" },
});
