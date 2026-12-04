import * as SecureStore from "expo-secure-store";

// The id returned by POST /me/devices, needed to remove the device on logout
const KEY = "togolove_device_id";

export async function saveDeviceId(id: number) {
  await SecureStore.setItemAsync(KEY, String(id));
}

export async function loadDeviceId(): Promise<number | null> {
  const value = await SecureStore.getItemAsync(KEY);
  return value ? Number(value) : null;
}

export async function clearDeviceId() {
  await SecureStore.deleteItemAsync(KEY);
}
