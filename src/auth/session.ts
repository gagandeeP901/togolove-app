import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const KEY = "togolove_token";

// Web preview only: SecureStore does not exist on the web, so the token
// stays in memory (lost on reload). On Android/iOS it is stored in the
// Keystore/Keychain, as the contract requires.
let webToken: string | null = null;

export async function saveToken(token: string) {
  if (Platform.OS === "web") {
    webToken = token;
    return;
  }
  await SecureStore.setItemAsync(KEY, token);
}

export async function getToken(): Promise<string | null> {
  if (Platform.OS === "web") return webToken;
  return SecureStore.getItemAsync(KEY);
}

export async function clearToken() {
  if (Platform.OS === "web") {
    webToken = null;
    return;
  }
  await SecureStore.deleteItemAsync(KEY);
}
