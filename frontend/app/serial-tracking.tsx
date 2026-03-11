import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { IndustrialButton } from "../components/ui/IndustrialButton";
import { IndustrialCard } from "../components/ui/IndustrialCard";
import { ScreenContainer } from "../components/ui/ScreenContainer";
import { StatusBadge } from "../components/ui/StatusBadge";
import { industrialTheme } from "../components/ui/industrial-theme";
import { apiGet } from "../lib/api";
import { SerialTrace } from "../types/operations";

export default function SerialTrackingScreen() {
  const [serialCode, setSerialCode] = useState("");
  const [trace, setTrace] = useState<SerialTrace | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadTrace = async () => {
    try {
      setError(null);
      const data = await apiGet<SerialTrace>(`/serials/${encodeURIComponent(serialCode.trim().toUpperCase())}`);
      setTrace(data);
    } catch (loadError) {
      setTrace(null);
      setError(loadError instanceof Error ? loadError.message : "Trace load failed");
    }
  };

  return (
    <ScreenContainer title="Serial Tracking" subtitle="Full traceability across inventory and repair history">
      <IndustrialCard title="Scan Serial" subtitle="Manufacturer, internal, or customer serial">
        <TextInput
          testID="trace-serial"
          style={styles.input}
          value={serialCode}
          onChangeText={setSerialCode}
          placeholder="RX- / MFG- / CUS-"
          autoCapitalize="characters"
          placeholderTextColor="#71717A"
        />
        <IndustrialButton
          testID="trace-search"
          label="Trace Serial"
          icon={<MaterialCommunityIcons name="timeline-search" color="#09090B" size={16} />}
          onPress={loadTrace}
          disabled={!serialCode.trim()}
        />
      </IndustrialCard>

      {trace ? (
        <>
          <IndustrialCard title={trace.internal_serial} subtitle={`${trace.item_code} · ${trace.location_code}`}>
            <StatusBadge text={trace.status} type={trace.status === "SHIPPED" ? "info" : "success"} />
            <Text style={styles.metaText}>Company: {trace.company_id}</Text>
            <Text style={styles.metaText}>Warehouse: {trace.warehouse_id}</Text>
          </IndustrialCard>

          <IndustrialCard title="Movement History" subtitle={`${trace.movement_history.length} events`}>
            {trace.movement_history.slice(0, 5).map((entry, idx) => (
              <View key={`${entry.movement_id ?? idx}`} style={styles.timelineRow}>
                <StatusBadge text={String(entry.movement_type ?? "EVENT")} type="neutral" />
                <Text style={styles.metaText}>{String(entry.created_at ?? "")}</Text>
              </View>
            ))}
          </IndustrialCard>
        </>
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
  timelineRow: {
    marginTop: industrialTheme.spacing.sm,
    gap: industrialTheme.spacing.xs,
  },
  metaText: {
    color: industrialTheme.colors.textSecondary,
    fontFamily: "monospace",
    fontSize: 13,
  },
  errorText: {
    color: industrialTheme.colors.error,
  },
});
