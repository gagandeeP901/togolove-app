import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import { apiRequest } from "../api/client";
import { getToken } from "../auth/session";
import { Card, PageTitle, Screen } from "../components/ui";
import { fonts, light } from "../config/theme";
import type { Locale } from "../i18n";
import { setLocale, useLocale, useT } from "../i18n";

// Language names are always written in their own language.
const OPTIONS: { value: Locale; label: string }[] = [
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
];

export default function Language() {
  const router = useRouter();
  const t = useT();
  const locale = useLocale();

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/settings");
  }

  async function choose(value: Locale) {
    setLocale(value);
    // Contract §9: PUT /me/locale (only when the user is logged in)
    if (await getToken()) {
      try {
        await apiRequest("PUT", "/me/locale", { locale: value });
      } catch {
        // the language is already changed on this phone
      }
    }
  }

  return (
    <Screen>
      <Pressable onPress={goBack} accessibilityRole="button">
        <Text style={styles.back}>{t("language.back")}</Text>
      </Pressable>

      <PageTitle subtitle={t("language.subtitle")}>
        {t("language.title")}
      </PageTitle>

      <Card>
        {OPTIONS.map((o, i) => {
          const on = locale === o.value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => choose(o.value)}
              style={[styles.row, i === OPTIONS.length - 1 && styles.rowLast]}
            >
              <Text style={[styles.rowText, on && styles.rowTextOn]}>
                {o.label}
              </Text>
              {on ? <Text style={styles.check}>✓</Text> : null}
            </Pressable>
          );
        })}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: fonts.sans, color: light.pageGold, fontSize: 15 },
  row: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: light.border,
  },
  rowLast: { borderBottomWidth: 0 },
  rowText: { fontFamily: fonts.sans, fontSize: 16, color: light.text },
  rowTextOn: { fontFamily: fonts.sansBold },
  check: { fontFamily: fonts.sansBold, fontSize: 18, color: light.goldDark },
});
