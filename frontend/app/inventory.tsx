import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { IndustrialButton } from "../components/ui/IndustrialButton";
import { IndustrialCard } from "../components/ui/IndustrialCard";
import { ScreenContainer } from "../components/ui/ScreenContainer";
import { StatusBadge } from "../components/ui/StatusBadge";
import { industrialTheme } from "../components/ui/industrial-theme";
import { apiGet, apiPost } from "../lib/api";
import { InventoryActionResult, InventorySearchResult } from "../types/operations";

export default function InventoryScreen() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<InventorySearchResult[]>([]);
  const [serialCode, setSerialCode] = useState("");
  const [fromLocation, setFromLocation] = useState("RACK-A1-BIN-01");
  const [toLocation, setToLocation] = useState("RACK-B2-BIN-03");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async () => {
    try {
      setError(null);
      const data = await apiGet<InventorySearchResult[]>(`/inventory/search?q=${encodeURIComponent(query)}`);
      setResults(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Search failed");
    }
  };

  const moveInventory = async () => {
    try {
      setError(null);
      const data = await apiPost<InventoryActionResult>("/inventory/move", {
        company_id: "REDIX-01",
        warehouse_id: "WH-MAIN",
        serial_code: serialCode.trim().toUpperCase(),
        from_location: fromLocation.trim().toUpperCase(),
        to_location: toLocation.trim().toUpperCase(),
        moved_by: "operator_01",
      });
      setMessage(data.message);
    } catch (moveError) {
      setError(moveError instanceof Error ? moveError.message : "Move failed");
    }
  };

  return (
    <ScreenContainer title="Inventory" subtitle="Locate, move, and validate stock by hierarchy">
      <IndustrialCard title="Search Stock" subtitle="Scan item, bin, or serial">
        <View style={styles.row}>
          <TextInput
            testID="inventory-query"
            style={[styles.input, styles.flexInput]}
            value={query}
            onChangeText={setQuery}
            placeholder="SERIAL / ITEM / BIN"
            placeholderTextColor="#71717A"
          />
          <IndustrialButton
            testID="inventory-search"
            label="Find"
            icon={<MaterialCommunityIcons name="magnify" color="#09090B" size={16} />}
            onPress={runSearch}
            disabled={!query.trim()}
            style={styles.compactButton}
          />
        </View>
        {results.slice(0, 4).map((row) => (
          <View key={row.internal_serial} style={styles.resultRow}>
            <StatusBadge text={row.status} type={row.status === "AVAILABLE" ? "success" : "warning"} />
            <Text style={styles.resultText}>{row.internal_serial} · {row.location_code}</Text>
          </View>
        ))}
      </IndustrialCard>

      <IndustrialCard title="Move Inventory" subtitle="Scan source ➜ serial ➜ destination">
        <TextInput testID="move-serial" style={styles.input} value={serialCode} onChangeText={setSerialCode} placeholder="Serial code" placeholderTextColor="#71717A" />
        <TextInput testID="move-from" style={styles.input} value={fromLocation} onChangeText={setFromLocation} placeholder="From location" placeholderTextColor="#71717A" />
        <TextInput testID="move-to" style={styles.input} value={toLocation} onChangeText={setToLocation} placeholder="To location" placeholderTextColor="#71717A" />
        <IndustrialButton
          testID="inventory-move"
          label="Confirm Transfer"
          icon={<MaterialCommunityIcons name="swap-horizontal" color="#09090B" size={16} />}
          onPress={moveInventory}
          disabled={!serialCode.trim()}
        />
      </IndustrialCard>

      {message ? <StatusBadge text={message} type="success" /> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: industrialTheme.spacing.sm,
    alignItems: "center",
  },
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
  flexInput: {
    flex: 1,
    marginBottom: 0,
  },
  compactButton: {
    width: 110,
  },
  resultRow: {
    marginTop: industrialTheme.spacing.sm,
    gap: industrialTheme.spacing.xs,
  },
  resultText: {
    color: industrialTheme.colors.textSecondary,
    fontFamily: "monospace",
    fontSize: 14,
  },
  errorText: {
    color: industrialTheme.colors.error,
    marginTop: industrialTheme.spacing.sm,
  },
});
