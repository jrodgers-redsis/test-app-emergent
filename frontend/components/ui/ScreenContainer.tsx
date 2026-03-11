import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { industrialTheme } from "./industrial-theme";

interface ScreenContainerProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function ScreenContainer({ title, subtitle, children }: ScreenContainerProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: industrialTheme.colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingTop: industrialTheme.spacing.md,
    paddingBottom: industrialTheme.spacing.md,
    paddingHorizontal: industrialTheme.spacing.md,
  },
  header: {
    marginBottom: industrialTheme.spacing.lg,
    gap: industrialTheme.spacing.sm,
  },
  title: {
    color: industrialTheme.colors.textPrimary,
    fontSize: 30,
    fontWeight: "700",
  },
  subtitle: {
    color: industrialTheme.colors.textSecondary,
    fontSize: 15,
  },
});
