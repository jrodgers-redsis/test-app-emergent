import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { industrialTheme } from "./industrial-theme";

type ButtonVariant = "primary" | "secondary" | "outline";

interface IndustrialButtonProps {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  variant?: ButtonVariant;
  disabled?: boolean;
  testID?: string;
  style?: ViewStyle;
}

export function IndustrialButton({
  label,
  onPress,
  icon,
  variant = "primary",
  disabled = false,
  testID,
  style,
}: IndustrialButtonProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withTiming(scale.value, { duration: 90 }) }],
  }));

  const variantStyle =
    variant === "primary"
      ? styles.primary
      : variant === "secondary"
        ? styles.secondary
        : styles.outline;

  const textStyle =
    variant === "primary"
      ? styles.primaryText
      : variant === "secondary"
        ? styles.secondaryText
        : styles.outlineText;

  return (
    <Animated.View style={[animatedStyle, style]}>
      <Pressable
        testID={testID}
        onPress={onPress}
        onPressIn={() => {
          scale.value = 0.97;
        }}
        onPressOut={() => {
          scale.value = 1;
        }}
        disabled={disabled}
        style={[styles.base, variantStyle, disabled && styles.disabled]}
      >
        {icon}
        <Text style={[styles.label, textStyle]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: industrialTheme.radius.lg,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    paddingHorizontal: industrialTheme.spacing.md,
    gap: industrialTheme.spacing.sm,
  },
  label: {
    fontSize: 17,
    fontWeight: "700",
  },
  primary: {
    backgroundColor: industrialTheme.colors.brand,
    borderColor: "#EAB308",
  },
  secondary: {
    backgroundColor: industrialTheme.colors.surface,
    borderColor: industrialTheme.colors.border,
  },
  outline: {
    backgroundColor: "transparent",
    borderColor: industrialTheme.colors.border,
  },
  primaryText: {
    color: industrialTheme.colors.brandText,
  },
  secondaryText: {
    color: industrialTheme.colors.textPrimary,
  },
  outlineText: {
    color: industrialTheme.colors.textPrimary,
  },
  disabled: {
    opacity: 0.45,
  },
});
