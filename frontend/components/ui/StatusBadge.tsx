import { StyleSheet, Text, View } from "react-native";
import { industrialTheme } from "./industrial-theme";

type StatusType = "success" | "warning" | "error" | "info" | "neutral";

interface StatusBadgeProps {
  text: string;
  type?: StatusType;
}

const palette: Record<StatusType, { bg: string; border: string; text: string }> = {
  success: { bg: "#052E1B", border: "#166534", text: industrialTheme.colors.success },
  warning: { bg: "#431407", border: "#9A3412", text: industrialTheme.colors.warning },
  error: { bg: "#450A0A", border: "#991B1B", text: industrialTheme.colors.error },
  info: { bg: "#172554", border: "#1D4ED8", text: industrialTheme.colors.info },
  neutral: { bg: industrialTheme.colors.surfaceAlt, border: industrialTheme.colors.border, text: industrialTheme.colors.textSecondary },
};

export function StatusBadge({ text, type = "neutral" }: StatusBadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: palette[type].bg, borderColor: palette[type].border }]}>
      <Text style={[styles.label, { color: palette[type].text }]}>{text.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignSelf: "flex-start",
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
