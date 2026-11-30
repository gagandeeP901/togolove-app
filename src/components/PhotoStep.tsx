import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { deletePhoto, uploadPhoto } from "../api/photos";
import { fonts, light } from "../config/theme";
import { ButtonRow, PrimaryButton, SecondaryButton } from "./ui";

const MAX_SIDE = 1600;
const MIN_SIDE = 600;
const SLOTS = [1, 2, 3, 4, 5];

type SlotState = { uri: string | null; busy: boolean };

async function compress(uri: string, width: number, height: number) {
  const ctx = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > MAX_SIDE) {
    ctx.resize(width >= height ? { width: MAX_SIDE } : { height: MAX_SIDE });
  }
  const ref = await ctx.renderAsync();
  return ref.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
}

export default function PhotoStep(props: {
  onBack: () => void;
  onNext: (uris: string[]) => void;
}) {
  const [slots, setSlots] = useState<Record<number, SlotState>>({
    1: { uri: null, busy: false },
    2: { uri: null, busy: false },
    3: { uri: null, busy: false },
    4: { uri: null, busy: false },
    5: { uri: null, busy: false },
  });
  const [error, setError] = useState<string | null>(null);

  const count = SLOTS.filter((n) => slots[n].uri).length;

  function patch(slot: number, value: Partial<SlotState>) {
    setSlots((prev) => ({ ...prev, [slot]: { ...prev[slot], ...value } }));
  }

  async function pick(slot: number) {
    setError(null);
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });
    if (res.canceled) return;

    const asset = res.assets[0];
    if (Math.min(asset.width, asset.height) < MIN_SIDE) {
      setError("Photo trop petite : 600 px minimum sur le plus petit côté.");
      return;
    }

    patch(slot, { busy: true });
    try {
      const out = await compress(asset.uri, asset.width, asset.height);
      console.log("PHOTO", slot, out.width, "x", out.height);
      await uploadPhoto(slot, out.uri);
      patch(slot, { uri: out.uri, busy: false });
    } catch (e) {
      console.log("PHOTO ERROR", e);
      patch(slot, { busy: false });
      setError("Échec de l’envoi. Réessayez.");
    }
  }

  async function remove(slot: number) {
    patch(slot, { busy: true });
    try {
      await deletePhoto(slot);
      patch(slot, { uri: null, busy: false });
    } catch {
      patch(slot, { busy: false });
      setError("Impossible de supprimer. Réessayez.");
    }
  }

  return (
    <View>
      <Text style={styles.heading}>Ajoutez exactement 5 photos</Text>
      <Text style={styles.sub}>
        Seul l’administrateur TOGOLOVE peut voir vos photos. JPEG, PNG ou WebP,
        5 Mo maximum, 600 px minimum.
      </Text>
      <Text style={styles.count}>{count} / 5 photos</Text>

      <View style={styles.grid}>
        {SLOTS.map((slot) => {
          const s = slots[slot];
          return (
            <Pressable
              key={slot}
              style={styles.slot}
              onPress={() => !s.busy && !s.uri && pick(slot)}
            >
              {s.uri ? (
                <>
                  <Image source={{ uri: s.uri }} style={styles.img} />
                  <Pressable style={styles.x} onPress={() => remove(slot)}>
                    <Text style={styles.xText}>×</Text>
                  </Pressable>
                </>
              ) : s.busy ? (
                <ActivityIndicator color={light.gold} />
              ) : (
                <>
                  <Text style={styles.plus}>+</Text>
                  <Text style={styles.add}>Ajouter</Text>
                </>
              )}
              {s.busy && s.uri && (
                <View style={styles.overlay}>
                  <ActivityIndicator color={light.white} />
                </View>
              )}
              <View style={styles.pill}>
                <Text style={styles.pillText}>Photo {slot}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <ButtonRow>
        <SecondaryButton title="Retour" onPress={props.onBack} />
        <PrimaryButton
          title="Continuer"
          disabled={count < 5}
          onPress={() => props.onNext(SLOTS.map((n) => slots[n].uri as string))}
        />
      </ButtonRow>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontFamily: fonts.serif, fontSize: 22, color: light.text },
  sub: { color: light.textMuted, fontSize: 13, marginTop: 6, lineHeight: 19 },
  count: {
    color: light.goldDark,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 8,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 16 },
  slot: {
    width: "31%",
    aspectRatio: 3 / 4,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: light.gold,
    backgroundColor: light.background,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  img: { width: "100%", height: "100%" },
  plus: { color: light.gold, fontSize: 30, lineHeight: 32 },
  add: { color: light.goldDark, fontSize: 12, marginTop: 2 },
  pill: {
    position: "absolute",
    left: 6,
    bottom: 6,
    backgroundColor: light.text,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  pillText: { color: light.white, fontSize: 10, fontWeight: "600" },
  x: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: light.text,
    alignItems: "center",
    justifyContent: "center",
  },
  xText: {
    color: light.white,
    fontSize: 16,
    fontWeight: "800",
    lineHeight: 18,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  error: { color: light.error, fontSize: 12, marginTop: 10 },
});
