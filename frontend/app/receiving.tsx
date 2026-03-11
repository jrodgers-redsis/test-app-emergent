import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { IndustrialButton } from "../components/ui/IndustrialButton";
import { IndustrialCard } from "../components/ui/IndustrialCard";
import { ScreenContainer } from "../components/ui/ScreenContainer";
import { StatusBadge } from "../components/ui/StatusBadge";
import { industrialTheme } from "../components/ui/industrial-theme";
import { apiPost } from "../lib/api";
import { ReceivingScanResult } from "../types/operations";

export default function ReceivingScreen() {
  const [locationCode, setLocationCode] = useState("RACK-A1-BIN-01");
  const [scannedCode, setScannedCode] = useState("");
  const [itemCode, setItemCode] = useState("PN-SERVER-KIT");
  const [result, setResult] = useState<ReceivingScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submitScan = async () => {
    try {
      setError(null);
      const response = await apiPost<ReceivingScanResult>("/receiving/scan", {
        company_id: "REDIX-01",
        warehouse_id: "WH-MAIN",
        location_code: locationCode.trim().toUpperCase(),
        scanned_code: scannedCode.trim().toUpperCase(),
        item_code: itemCode.trim().toUpperCase(),
        source_document: "PO-QR-SESSION",
      });
      setResult(response);
      setScannedCode("");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Receiving failed");
    }
  };

  return (
    <ScreenContainer title="Receiving" subtitle="Scan bin/rack and serial with duplicate validation">
      <IndustrialCard title="Scan Workflow" subtitle="Bin ➜ Serial ➜ Register ➜ Location assignment">
        <View style={styles.inputWrap}>
          <Text style={styles.label}>Location Code</Text>
          <TextInput testID="receiving-location" style={styles.input} value={locationCode} onChangeText={setLocationCode} />
        </View>
        <View style={styles.inputWrap}>
          <Text style={styles.label}>Scanned Serial / QR</Text>
          <TextInput
            testID="receiving-serial"
            style={styles.input}
            value={scannedCode}
            onChangeText={setScannedCode}
            autoCapitalize="characters"
            placeholder="MFG-XXXX or RX-XXXX"
            placeholderTextColor="#71717A"
          />
        </View>
        <View style={styles.inputWrap}>
          <Text style={styles.label}>Item Code</Text>
          <TextInput testID="receiving-item" style={styles.input} value={itemCode} onChangeText={setItemCode} />
        </View>
        <IndustrialButton
          testID="receiving-submit"
          label="Register Scan"
          icon={<MaterialCommunityIcons name="barcode-scan" color="#09090B" size={18} />}
          onPress={submitScan}
          disabled={!scannedCode.trim()}
        />
      </IndustrialCard>

      {result ? (
        <IndustrialCard title="Latest Result" subtitle={result.internal_serial}>
          <StatusBadge text={result.duplicate ? "duplicate detected" : "serial created"} type={result.duplicate ? "warning" : "success"} />
          <Text style={styles.metaText}>Kind: {result.serial_kind}</Text>
          <Text style={styles.metaText}>Location: {result.location_code}</Text>
          <Text style={styles.metaText}>Event: {result.event_type}</Text>
        </IndustrialCard>
      ) : null}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  inputWrap: {
    marginBottom: industrialTheme.spacing.md,
  },
  label: {
    fontSize: 13,
    letterSpacing: 0.4,
    color: industrialTheme.colors.textSecondary,
    marginBottom: industrialTheme.spacing.xs,
    textTransform: "uppercase",
    fontWeight: "600",
  },
  input: {
    minHeight: 52,
    borderRadius: industrialTheme.radius.md,
    borderWidth: 1,
    borderColor: industrialTheme.colors.border,
    backgroundColor: "#0A0A0A",
    color: industrialTheme.colors.textPrimary,
    paddingHorizontal: industrialTheme.spacing.md,
    fontSize: 16,
    fontFamily: "monospace",
  },
  metaText: {
    marginTop: industrialTheme.spacing.sm,
    color: industrialTheme.colors.textSecondary,
    fontFamily: "monospace",
    fontSize: 14,
  },
  errorText: {
    color: industrialTheme.colors.error,
    fontSize: 14,
  },
});
