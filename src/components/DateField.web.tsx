import { StyleSheet, Text, View } from "react-native";
import { light } from "../config/theme";

type Props = {
  label: string;
  value: string; // "AAAA-MM-JJ" or ""
  onChange: (iso: string) => void;
  error?: string;
  hint?: string;
  half?: boolean;
};

function todayIso() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export default function DateField(props: Props) {
  return (
    <View style={props.half ? s.half : s.full}>
      <Text style={s.label}>{props.label}</Text>
      <input
        type="date"
        value={props.value}
        max={todayIso()}
        onChange={(e) => props.onChange(e.target.value)}
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "11px 14px",
          fontSize: 15,
          fontFamily: "inherit",
          color: light.text,
          backgroundColor: props.error ? light.errorBg : light.white,
          border: `1px solid ${props.error ? light.error : light.border}`,
          borderRadius: 10,
          outline: "none",
        }}
      />
      {props.error ? (
        <Text style={s.error}>{props.error}</Text>
      ) : props.hint ? (
        <Text style={s.hint}>{props.hint}</Text>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  full: { width: "100%" },
  half: { flex: 1, minWidth: 0 },
  label: {
    color: light.text,
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },
  error: { color: light.error, fontSize: 12, marginTop: 4 },
  hint: { color: light.textMuted, fontSize: 12, marginTop: 4, lineHeight: 17 },
});
