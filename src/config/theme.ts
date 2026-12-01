import { Platform } from "react-native";

// Dark palette (Welcome screen)
export const colors = {
  background: "#4A0E21",
  surface: "#6B1A33",
  gold: "#D4AF6A",
  goldDark: "#B8924A",
  cream: "#F5EDE0",
  text: "#FFFFFF",
  textMuted: "#D9C3C9",
};

// Card palette (white card, website style) + page palette (burgundy background)
export const light = {
  background: "#F8F4EC",
  card: "#FFFFFF",
  gold: "#C9A24D",
  goldDark: "#8F6B1E",
  goldSoft: "#EFE6CF",
  text: "#2B2622",
  textMuted: "#7A726A",
  border: "#E3DCCB",
  error: "#D64545",
  errorBg: "#FDEEEE",
  white: "#FFFFFF",
  onGold: "#2B2210",

  // outside the white card
  pageBg: "#4A0E21",
  pageText: "#F5EDE0",
  pageMuted: "#D9C3C9",
  pageGold: "#D4AF6A",
  pageLine: "#7B3A50",
};

// Playfair Display (titles) + Inter (body text).
// The names below must match what _layout.tsx loads with useFonts().
// On web, Georgia / system fonts are the fallback until the fonts are ready.
const withFallback = (name: string, fallback: string) =>
  Platform.OS === "web" ? `${name}, ${fallback}` : name;

export const fonts = {
  serif: withFallback("PlayfairDisplay_400Regular", "Georgia, serif"),
  serifBold: withFallback("PlayfairDisplay_700Bold", "Georgia, serif"),
  sans: withFallback("Inter_400Regular", "system-ui, sans-serif"),
  sansMedium: withFallback("Inter_500Medium", "system-ui, sans-serif"),
  sansSemiBold: withFallback("Inter_600SemiBold", "system-ui, sans-serif"),
  sansBold: withFallback("Inter_700Bold", "system-ui, sans-serif"),
};
