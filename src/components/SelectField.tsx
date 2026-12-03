import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { fonts, light } from "../config/theme";
import type { Option } from "./ui";

export default function SelectField<T extends string>(props: {
  label: string;
  options: Option<T>[];
  value: T | null;
  onChange: (v: T) => void;
  placeholder?: string;
  error?: string;
  half?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected = props.options.find((o) => o.value === props.value);

  return (
    <View style={props.half ? s.half : s.full}>
      <Text style={s.label}>{props.label}</Text>

      <Pressable
        style={[s.box, !!props.error && s.boxError]}
        onPress={() => setOpen(true)}
      >
        <Text style={s.value} numberOfLines={1}>
          {selected ? selected.label : (props.placeholder ?? "Choisir…")}
        </Text>
        <Text style={s.chevron}>▾</Text>
      </Pressable>

      {props.error ? <Text style={s.error}>{props.error}</Text> : null}

      <Modal
        transparent
        animationType="fade"
        visible={open}
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={s.overlay} onPress={() => setOpen(false)}>
          <Pressable style={s.sheet} onPress={() => {}}>
            <Text style={s.sheetTitle}>{props.label}</Text>
            <ScrollView style={s.list}>
              {props.options.map((o) => {
                const on = o.value === props.value;
                return (
                  <Pressable
                    key={o.value}
                    style={[s.option, on && s.optionOn]}
                    onPress={() => {
                      props.onChange(o.value);
                      setOpen(false);
                    }}
                  >
                    <Text style={[s.optionText, on && s.optionTextOn]}>
                      {o.label}
                    </Text>
                    {on && <Text style={s.check}>✓</Text>}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  full: { width: "100%" },
  half: { flex: 1, minWidth: 0 },
  label: {
    fontFamily: fonts.sansSemiBold,
    color: light.text,
    fontSize: 13,
    marginBottom: 6,
  },
  box: {
    backgroundColor: light.white,
    borderWidth: 1,
    borderColor: light.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  boxError: { borderColor: light.error, backgroundColor: light.errorBg },
  value: {
    fontFamily: fonts.sans,
    color: light.text,
    fontSize: 15,
    flexShrink: 1,
  },
  chevron: { color: light.text, fontSize: 14 },
  error: {
    fontFamily: fonts.sans,
    color: light.error,
    fontSize: 12,
    marginTop: 4,
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 24,
  },
  sheet: {
    backgroundColor: light.white,
    borderRadius: 16,
    padding: 16,
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
  },
  sheetTitle: {
    fontFamily: fonts.sansBold,
    color: light.text,
    fontSize: 15,
    marginBottom: 8,
  },
  list: { maxHeight: 360 },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  optionOn: { backgroundColor: light.goldSoft },
  optionText: { fontFamily: fonts.sans, color: light.text, fontSize: 15 },
  optionTextOn: { fontFamily: fonts.sansBold },
  check: { fontFamily: fonts.sansBold, color: light.goldDark },
});
