import { ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { fonts, light } from "../config/theme";
import LanguageSwitch from "./LanguageSwitch";

export type Option<T extends string> = { value: T; label: string };

export function Screen(props: { children: ReactNode }) {
  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={s.screenContent}
      keyboardShouldPersistTaps="handled"
    >
      <View style={s.column}>
        <LanguageSwitch />
        {props.children}
      </View>
    </ScrollView>
  );
}

export function PageTitle(props: { children: ReactNode; subtitle?: string }) {
  return (
    <View style={s.titleWrap}>
      <Text style={s.pageTitle}>{props.children}</Text>
      {props.subtitle ? <Text style={s.subtitle}>{props.subtitle}</Text> : null}
    </View>
  );
}

export function Card(props: { children: ReactNode }) {
  return <View style={s.card}>{props.children}</View>;
}

export function Stepper(props: {
  step: number;
  labels: string[];
  onStepPress?: (n: number) => void;
}) {
  return (
    <View style={s.stepper}>
      {props.labels.map((label, i) => {
        const n = i + 1;
        const active = n === props.step;
        const done = n < props.step;
        const canPress = done && !!props.onStepPress;
        return (
          <View key={label} style={[s.stepGroup, i > 0 && s.stepGrow]}>
            {i > 0 && (
              <View style={[s.stepLine, (done || active) && s.stepLineOn]} />
            )}
            <Pressable
              style={s.stepItem}
              disabled={!canPress}
              onPress={() => props.onStepPress?.(n)}
            >
              <View style={[s.circle, (done || active) && s.circleOn]}>
                <Text
                  style={[s.circleText, (done || active) && s.circleTextOn]}
                >
                  {done ? "✓" : n}
                </Text>
              </View>
              <Text style={[s.stepLabel, active && s.stepLabelOn]}>
                {label}
              </Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

export function Grid(props: { children: ReactNode }) {
  return <View style={s.grid}>{props.children}</View>;
}

export function Row(props: { children: ReactNode }) {
  return <View style={s.row}>{props.children}</View>;
}

type FieldProps = TextInputProps & {
  label: string;
  error?: string;
  hint?: ReactNode;
  half?: boolean;
};

export function Field({
  label,
  error,
  hint,
  half,
  style,
  ...rest
}: FieldProps) {
  return (
    <View style={half ? s.half : s.full}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        placeholderTextColor={light.textMuted}
        style={[s.input, !!error && s.inputError, style]}
        {...rest}
      />
      {error ? (
        <Text style={s.error}>{error}</Text>
      ) : hint ? (
        <Text style={s.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

export function FixedField(props: {
  label: string;
  value: string;
  half?: boolean;
}) {
  return (
    <View style={props.half ? s.half : s.full}>
      <Text style={s.label}>{props.label}</Text>
      <View style={[s.input, s.fixed]}>
        <Text style={s.fixedText}>{props.value}</Text>
      </View>
    </View>
  );
}

export function ChoiceField<T extends string>(props: {
  label: string;
  options: Option<T>[];
  value: T | null;
  onChange: (v: T) => void;
  error?: string;
  half?: boolean;
}) {
  return (
    <View style={props.half ? s.half : s.full}>
      <Text style={s.label}>{props.label}</Text>
      <View style={s.chips}>
        {props.options.map((o) => {
          const on = props.value === o.value;
          return (
            <Pressable
              key={o.value}
              style={[s.chip, on && s.chipOn]}
              onPress={() => props.onChange(o.value)}
            >
              <Text style={[s.chipText, on && s.chipTextOn]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {props.error ? <Text style={s.error}>{props.error}</Text> : null}
    </View>
  );
}

export function CheckRow(props: {
  checked: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable style={s.checkRow} onPress={props.onToggle}>
      <View style={[s.box, props.checked && s.boxOn]}>
        {props.checked && <Text style={s.tick}>✓</Text>}
      </View>
      <Text style={s.checkText}>{props.children}</Text>
    </Pressable>
  );
}

export function ButtonRow(props: { children: ReactNode }) {
  return <View style={s.buttonRow}>{props.children}</View>;
}

export function PrimaryButton(props: {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      style={[s.btnPrimary, props.disabled && s.btnDisabled]}
      disabled={props.disabled}
      onPress={props.onPress}
    >
      <Text style={s.btnPrimaryText}>{props.title}</Text>
    </Pressable>
  );
}

export function SecondaryButton(props: {
  title: string;
  onPress?: () => void;
}) {
  return (
    <Pressable style={s.btnSecondary} onPress={props.onPress}>
      <Text style={s.btnSecondaryText}>{props.title}</Text>
    </Pressable>
  );
}

// Inter: each weight is its own font family (no fontWeight, so bold also
// works on Android). sans = 400, sansSemiBold = 600, sansBold = 700.
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: light.pageBg },
  screenContent: { paddingHorizontal: 20, paddingVertical: 40 },
  column: { width: "100%", maxWidth: 640, alignSelf: "center" },

  titleWrap: { marginTop: 18, marginBottom: 14 },
  pageTitle: {
    fontFamily: fonts.serif,
    fontSize: 30,
    color: light.pageGold,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: fonts.sans,
    color: light.pageMuted,
    fontSize: 14,
    textAlign: "center",
    marginTop: 6,
  },

  card: {
    backgroundColor: light.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: light.border,
    padding: 20,
    marginTop: 20,
  },

  stepper: { flexDirection: "row", alignItems: "center", paddingHorizontal: 4 },
  stepGroup: { flexDirection: "row", alignItems: "center" },
  stepGrow: { flex: 1 },
  stepItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: light.pageLine,
    marginHorizontal: 8,
  },
  stepLineOn: { backgroundColor: light.pageGold },
  circle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: light.pageGold,
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  circleOn: { backgroundColor: light.pageGold },
  circleText: {
    fontFamily: fonts.sansBold,
    color: light.pageGold,
    fontSize: 13,
  },
  circleTextOn: { color: light.onGold },
  stepLabel: { fontFamily: fonts.sans, color: light.pageMuted, fontSize: 12 },
  stepLabelOn: { fontFamily: fonts.sansSemiBold, color: light.pageText },

  grid: { gap: 16, marginTop: 16 },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 16 },
  full: { width: "100%" },
  half: { flex: 1, minWidth: 0 },

  label: {
    fontFamily: fonts.sansSemiBold,
    color: light.text,
    fontSize: 13,
    marginBottom: 6,
  },
  input: {
    fontFamily: fonts.sans,
    backgroundColor: light.white,
    borderWidth: 1,
    borderColor: light.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: light.text,
    fontSize: 15,
  },
  inputError: { borderColor: light.error, backgroundColor: light.errorBg },
  fixed: { backgroundColor: light.background, justifyContent: "center" },
  fixedText: { fontFamily: fonts.sans, color: light.textMuted, fontSize: 15 },
  error: {
    fontFamily: fonts.sans,
    color: light.error,
    fontSize: 12,
    marginTop: 4,
  },
  hint: {
    fontFamily: fonts.sans,
    color: light.textMuted,
    fontSize: 12,
    marginTop: 4,
    lineHeight: 17,
  },

  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: light.border,
    backgroundColor: light.white,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  chipOn: { backgroundColor: light.gold, borderColor: light.gold },
  chipText: { fontFamily: fonts.sans, color: light.text, fontSize: 14 },
  chipTextOn: { fontFamily: fonts.sansBold, color: light.onGold },

  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 14,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: light.gold,
    backgroundColor: light.white,
    alignItems: "center",
    justifyContent: "center",
  },
  boxOn: { backgroundColor: light.gold },
  tick: { fontFamily: fonts.sansBold, color: light.onGold, fontSize: 14 },
  checkText: {
    fontFamily: fonts.sans,
    color: light.text,
    fontSize: 13,
    flex: 1,
    lineHeight: 19,
  },

  buttonRow: { flexDirection: "row", gap: 12, marginTop: 24 },
  btnPrimary: {
    flexGrow: 1,
    backgroundColor: light.gold,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  btnPrimaryText: {
    fontFamily: fonts.sansBold,
    color: light.onGold,
    fontSize: 15,
  },
  btnDisabled: { opacity: 0.45 },
  btnSecondary: {
    flexGrow: 1,
    borderWidth: 1,
    borderColor: light.gold,
    backgroundColor: light.white,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  btnSecondaryText: {
    fontFamily: fonts.sansSemiBold,
    color: light.goldDark,
    fontSize: 15,
  },
});
