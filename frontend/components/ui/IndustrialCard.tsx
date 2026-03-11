import { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { industrialTheme } from "./industrial-theme";

interface IndustrialCardProps {
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  children?: ReactNode;
}

export function IndustrialCard({ title, subtitle, rightSlot, children }: IndustrialCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {rightSlot}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: industrialTheme.colors.surface,
    borderWidth: 1,
    borderColor: industrialTheme.colors.border,
    borderRadius: industrialTheme.radius.lg,
    padding: industrialTheme.spacing.md,
    marginBottom: industrialTheme.spacing.md,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: industrialTheme.spacing.sm,
    gap: industrialTheme.spacing.sm,
  },
  titleBlock: {
    flex: 1,
    gap: industrialTheme.spacing.xs,
  },
  title: {
    color: industrialTheme.colors.textPrimary,
    fontSize: 20,
    fontWeight: "700",
  },
  subtitle: {
    color: industrialTheme.colors.textSecondary,
    fontSize: 14,
  },
});
