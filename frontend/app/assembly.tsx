import { useState } from "react";
import { StyleSheet, Text, TextInput } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { IndustrialButton } from "../components/ui/IndustrialButton";
import { IndustrialCard } from "../components/ui/IndustrialCard";
import { ScreenContainer } from "../components/ui/ScreenContainer";
import { StatusBadge } from "../components/ui/StatusBadge";
import { industrialTheme } from "../components/ui/industrial-theme";
import { apiPost } from "../lib/api";

interface BuildResult {
  build_order_id: string;
  final_internal_serial: string;
  consumed_components: string[];
  status: string;
}

export default function AssemblyScreen() {
  const [buildOrder, setBuildOrder] = useState("BO-REDIX-1001");
  const [finalItemCode, setFinalItemCode] = useState("PN-SERVER-KIT");
  const [components, setComponents] = useState("RX-CPU-001,RX-RAM-010,RX-SSD-220");
  const [result, setResult] = useState<BuildResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const buildAssembly = async () => {
    try {
      setError(null);
      const componentSerials = components
        .split(",")
        .map((code) => code.trim().toUpperCase())
        .filter(Boolean);

      const data = await apiPost<BuildResult>("/assembly/build", {
        company_id: "REDIX-01",
        warehouse_id: "WH-MAIN",
        build_order_id: buildOrder,
        final_item_code: finalItemCode,
        component_serials: componentSerials,
        built_by: "tech_assembly_01",
      });
      setResult(data);
    } catch (buildError) {
      setError(buildError instanceof Error ? buildError.message : "Assembly failed");
    }
  };

  return (
    <ScreenContainer title="Assembly / Production" subtitle="Consume components and generate final serial genealogy">
      <IndustrialCard title="Build Unit" subtitle="BOM validation before finalization">
        <TextInput testID="build-order" style={styles.input} value={buildOrder} onChangeText={setBuildOrder} placeholder="Build order" placeholderTextColor="#71717A" />
        <TextInput testID="build-item" style={styles.input} value={finalItemCode} onChangeText={setFinalItemCode} placeholder="Final item code" placeholderTextColor="#71717A" />
        <TextInput testID="build-components" style={styles.input} value={components} onChangeText={setComponents} placeholder="Component serials" placeholderTextColor="#71717A" />
        <IndustrialButton
          testID="build-submit"
          label="Execute Build"
          icon={<MaterialCommunityIcons name="cog-outline" color="#09090B" size={16} />}
          onPress={buildAssembly}
          disabled={!components.trim()}
        />
      </IndustrialCard>

      {result ? (
        <IndustrialCard title="Build Complete" subtitle={result.final_internal_serial}>
          <StatusBadge text={result.status} type="success" />
          <Text style={styles.metaText}>Build order: {result.build_order_id}</Text>
          <Text style={styles.metaText}>Components consumed: {result.consumed_components.length}</Text>
        </IndustrialCard>
      ) : null}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 52,
    borderRadius: industrialTheme.radius.md,
    borderWidth: 1,
    borderColor: industrialTheme.colors.border,
    backgroundColor: "#0A0A0A",
    color: industrialTheme.colors.textPrimary,
    paddingHorizontal: industrialTheme.spacing.md,
    marginBottom: industrialTheme.spacing.sm,
    fontFamily: "monospace",
  },
  metaText: {
    color: industrialTheme.colors.textSecondary,
    fontFamily: "monospace",
    fontSize: 13,
    marginTop: industrialTheme.spacing.sm,
  },
  errorText: {
    color: industrialTheme.colors.error,
  },
});
