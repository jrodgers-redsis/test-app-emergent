import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { IndustrialButton } from "../components/ui/IndustrialButton";
import { IndustrialCard } from "../components/ui/IndustrialCard";
import { ScreenContainer } from "../components/ui/ScreenContainer";
import { StatusBadge } from "../components/ui/StatusBadge";
import { industrialTheme } from "../components/ui/industrial-theme";
import { apiGet } from "../lib/api";
import { ContextSummary } from "../types/operations";

const modules = [
  { title: "Receiving", route: "/receiving", icon: <MaterialCommunityIcons name="barcode-scan" color="#FACC15" size={20} /> },
  { title: "Inventory", route: "/inventory", icon: <MaterialCommunityIcons name="archive-outline" color="#FACC15" size={20} /> },
  { title: "Serial Tracking", route: "/serial-tracking", icon: <MaterialCommunityIcons name="timeline-text-outline" color="#FACC15" size={20} /> },
  { title: "Repairs", route: "/repairs", icon: <MaterialCommunityIcons name="wrench-outline" color="#FACC15" size={20} /> },
  { title: "Assembly", route: "/assembly", icon: <MaterialCommunityIcons name="cpu-64-bit" color="#FACC15" size={20} /> },
  { title: "Logistics", route: "/logistics", icon: <MaterialCommunityIcons name="truck-delivery-outline" color="#FACC15" size={20} /> },
  { title: "Event Log", route: "/event-log", icon: <MaterialCommunityIcons name="clipboard-text-clock-outline" color="#FACC15" size={20} /> },
];

export default function Index() {
  const [summary, setSummary] = useState<ContextSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const data = await apiGet<ContextSummary>("/context/summary");
        setSummary(data);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load summary");
      }
    };
    loadSummary();
  }, []);

  return (
    <ScreenContainer
      title="REDIX Operations"
      subtitle="Scan-first ERP workflows for receiving, repairs, and shipping"
    >
      <IndustrialCard title="Live Context" subtitle="Company and warehouse runtime view">
        <View style={styles.metricsRow}>
          <StatusBadge text={`Companies ${summary?.companies ?? "-"}`} type="info" />
          <StatusBadge text={`Warehouses ${summary?.warehouses ?? "-"}`} type="info" />
          <StatusBadge text={`Open Repairs ${summary?.open_repairs ?? "-"}`} type="warning" />
        </View>
        <View style={styles.syncRow}>
          <MaterialCommunityIcons name="wifi" color="#3B82F6" size={16} />
          <Text style={styles.syncText}>Pending sync actions: {summary?.pending_sync_actions ?? "-"}</Text>
        </View>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </IndustrialCard>

      <IndustrialCard title="Operational Modules" subtitle="Large controls for scanner/PDA usage">
        {modules.map((module) => (
          <IndustrialButton
            key={module.route}
            testID={`open-${module.title.toLowerCase().replace(/\s+/g, "-")}`}
            label={module.title}
            icon={module.icon}
            variant="secondary"
            onPress={() => {
              router.push(module.route as never);
            }}
            style={styles.moduleButton}
          />
        ))}
      </IndustrialCard>

      <IndustrialButton
        testID="open-sync-center"
        label="Open Sync Center"
        onPress={() => {
          router.push("/sync-center");
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  moduleButton: {
    marginBottom: industrialTheme.spacing.sm,
  },
  metricsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: industrialTheme.spacing.sm,
    marginBottom: industrialTheme.spacing.md,
  },
  syncRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: industrialTheme.spacing.sm,
  },
  syncText: {
    color: industrialTheme.colors.textSecondary,
    fontSize: 14,
  },
  errorText: {
    marginTop: industrialTheme.spacing.sm,
    color: industrialTheme.colors.error,
    fontSize: 13,
  },
});
