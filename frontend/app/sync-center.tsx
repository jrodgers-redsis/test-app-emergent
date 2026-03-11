import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { IndustrialButton } from "../components/ui/IndustrialButton";
import { IndustrialCard } from "../components/ui/IndustrialCard";
import { ScreenContainer } from "../components/ui/ScreenContainer";
import { StatusBadge } from "../components/ui/StatusBadge";
import { industrialTheme } from "../components/ui/industrial-theme";
import { apiPost } from "../lib/api";

interface SyncResult {
  successes: string[];
  failures: string[];
}

export default function SyncCenterScreen() {
  const [result, setResult] = useState<SyncResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runSync = async () => {
    try {
      setError(null);
      const payload = {
        company_id: "REDIX-01",
        warehouse_id: "WH-MAIN",
        actor_id: "operator_01",
        actions: [
          {
            action_type: "INVENTORY_TRANSFER",
            payload: { serial_code: "RX-100001", from: "A1", to: "B2" },
          },
          {
            action_type: "RECEIVE_ITEM",
            payload: { serial_code: "MFG-9982", location_code: "A1" },
          },
        ],
      };
      const data = await apiPost<SyncResult>("/sync/batch", payload);
      setResult(data);
    } catch (syncError) {
      setError(syncError instanceof Error ? syncError.message : "Sync failed");
    }
  };

  return (
    <ScreenContainer title="Sync Center" subtitle="Offline-first queue upload and conflict visibility">
      <IndustrialCard title="Sync Strategy" subtitle="FIFO queue with retry and conflict tickets">
        <Text style={styles.text}>• Local actions are queued when offline.</Text>
        <Text style={styles.text}>• Sync sends actions in order once connection returns.</Text>
        <Text style={styles.text}>• Failures are flagged for supervisor correction.</Text>
      </IndustrialCard>

      <IndustrialButton
        testID="sync-batch"
        label="Sync Pending Actions"
        icon={<MaterialCommunityIcons name="cloud-upload-outline" color="#09090B" size={16} />}
        onPress={runSync}
      />

      {result ? (
        <IndustrialCard title="Last Sync Result" subtitle="Batch processing status">
          <StatusBadge text={`Success ${result.successes.length}`} type="success" />
          <StatusBadge text={`Failed ${result.failures.length}`} type={result.failures.length ? "error" : "neutral"} />
        </IndustrialCard>
      ) : null}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  text: {
    color: industrialTheme.colors.textSecondary,
    fontSize: 14,
    marginBottom: industrialTheme.spacing.sm,
  },
  errorText: {
    marginTop: industrialTheme.spacing.sm,
    color: industrialTheme.colors.error,
  },
});
