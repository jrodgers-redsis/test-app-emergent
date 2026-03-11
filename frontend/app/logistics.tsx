import { useState } from "react";
import { StyleSheet, Text, TextInput } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { IndustrialButton } from "../components/ui/IndustrialButton";
import { IndustrialCard } from "../components/ui/IndustrialCard";
import { ScreenContainer } from "../components/ui/ScreenContainer";
import { StatusBadge } from "../components/ui/StatusBadge";
import { industrialTheme } from "../components/ui/industrial-theme";
import { apiPost } from "../lib/api";

interface DispatchResult {
  box_code: string;
  carrier: string;
  tracking_number: string;
  shipped_count: number;
  status: string;
}

export default function LogisticsScreen() {
  const [boxCode, setBoxCode] = useState("BOX-1001");
  const [serialList, setSerialList] = useState("RX-100001,RX-100002");
  const [carrier, setCarrier] = useState("DHL");
  const [trackingNo, setTrackingNo] = useState("TRK-REDIX-001");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const packageBox = async () => {
    try {
      setError(null);
      const serials = serialList
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);

      const response = await apiPost<{ message: string }>("/logistics/package", {
        company_id: "REDIX-01",
        warehouse_id: "WH-MAIN",
        box_code: boxCode,
        serial_codes: serials,
        dimensions_cm: { length: 45, width: 30, height: 22 },
        packed_by: "shipper_01",
      });
      setMessage(response.message);
    } catch (packError) {
      setError(packError instanceof Error ? packError.message : "Packaging failed");
    }
  };

  const dispatch = async () => {
    try {
      setError(null);
      const response = await apiPost<DispatchResult>("/logistics/dispatch", {
        company_id: "REDIX-01",
        warehouse_id: "WH-MAIN",
        box_code: boxCode,
        carrier,
        tracking_number: trackingNo,
        dispatched_by: "shipper_01",
      });
      setMessage(`Dispatched ${response.shipped_count} serial(s)`);
    } catch (dispatchError) {
      setError(dispatchError instanceof Error ? dispatchError.message : "Dispatch failed");
    }
  };

  return (
    <ScreenContainer title="Logistics" subtitle="Packaging and shipping with traceability events">
      <IndustrialCard title="Packaging" subtitle="Scan serials, assign box, capture dimensions">
        <TextInput testID="box-code" style={styles.input} value={boxCode} onChangeText={setBoxCode} placeholder="Box code" placeholderTextColor="#71717A" />
        <TextInput testID="serial-list" style={styles.input} value={serialList} onChangeText={setSerialList} placeholder="Comma-separated serials" placeholderTextColor="#71717A" />
        <IndustrialButton testID="package-box" label="Package Box" onPress={packageBox} disabled={!boxCode.trim() || !serialList.trim()} />
      </IndustrialCard>

      <IndustrialCard title="Shipping" subtitle="Assign carrier and tracking before dispatch">
        <TextInput testID="carrier" style={styles.input} value={carrier} onChangeText={setCarrier} placeholder="Carrier" placeholderTextColor="#71717A" />
        <TextInput testID="tracking-no" style={styles.input} value={trackingNo} onChangeText={setTrackingNo} placeholder="Tracking number" placeholderTextColor="#71717A" />
        <IndustrialButton testID="dispatch-box" label="Dispatch Shipment" icon={<MaterialCommunityIcons name="truck-delivery-outline" color="#09090B" size={16} />} onPress={dispatch} />
      </IndustrialCard>

      {message ? <StatusBadge text={message} type="success" /> : null}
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
  errorText: {
    color: industrialTheme.colors.error,
    marginTop: industrialTheme.spacing.sm,
  },
});
