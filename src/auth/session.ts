import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const KEY = "togolove_token";

// Web preview only: SecureStore does not exist on the web, so the token
// stays in memory (lost on reload). On Android/iOS it is stored in the
// Keystore/Keychain, as the contract requires.
let webToken: string | null = null;

type Hook = () => void | Promise<void>;
const afterSave: Hook[] = [];
const beforeClear: Hook[] = [];
let clearing = false;

// Other parts of the app (like push) can react to login / logout
export function onTokenSaved(cb: Hook) {
  afterSave.push(cb);
}
export function onBeforeTokenCleared(cb: Hook) {
  beforeClear.push(cb);
}

export async function saveToken(token: string) {
  if (Platform.OS === "web") {
    webToken = token;
  } else {
    await SecureStore.setItemAsync(KEY, token);
  }
  // Do not wait: asking for a permission must never slow down the login
  afterSave.forEach((cb) => {
    Promise.resolve()
      .then(cb)
      .catch(() => {});
  });
}

export async function getToken(): Promise<string | null> {
  if (Platform.OS === "web") return webToken;
  return SecureStore.getItemAsync(KEY);
}

export async function clearToken() {
  if (!clearing) {
    clearing = true;
    try {
      // Runs while the token still exists (max 3 seconds)
      await Promise.race([
        Promise.all(
          beforeClear.map((cb) =>
            Promise.resolve()
              .then(cb)
              .catch(() => {}),
          ),
        ),
        new Promise((resolve) => setTimeout(resolve, 3000)),
      ]);
    } finally {
      clearing = false;
    }
  }
  if (Platform.OS === "web") {
    webToken = null;
  } else {
    await SecureStore.deleteItemAsync(KEY);
  }
}
