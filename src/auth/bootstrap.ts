import Constants from "expo-constants";
import type { Href } from "expo-router";
import { Platform } from "react-native";
import { apiRequest } from "../api/client";
import { routeForStatus } from "./routing";
import { getToken } from "./session";

type ConfigResponse = {
  data: {
    app: {
      android_min_version: string;
      ios_min_version: string;
    };
  };
};
type MeResponse = { data: { status: string } };

export type BootResult =
  | { kind: "update" }
  | { kind: "route"; href: Href }
  | { kind: "welcome" };

// "1.10.0" is newer than "1.9.0" (compare number by number)
export function isOlder(current: string, min: string) {
  const a = current.split(".").map((n) => parseInt(n, 10) || 0);
  const b = min.split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (x < y) return true;
    if (x > y) return false;
  }
  return false;
}

// Contract §12B: Splash / version check, then routing by status
export async function bootstrap(): Promise<BootResult> {
  const config = await apiRequest<ConfigResponse>("GET", "/config");

  // 1. Version check (phone only; the browser preview has no store)
  if (Platform.OS !== "web") {
    const current = Constants.expoConfig?.version ?? "0.0.0";
    const min =
      Platform.OS === "ios"
        ? config.data.app.ios_min_version
        : config.data.app.android_min_version;
    if (isOlder(current, min)) return { kind: "update" };
  }

  // 2. Already logged in? Show the screen for the user's status
  const token = await getToken();
  if (!token) return { kind: "welcome" };

  const me = await apiRequest<MeResponse>("GET", "/auth/me");
  return { kind: "route", href: routeForStatus(me.data.status) };
}
