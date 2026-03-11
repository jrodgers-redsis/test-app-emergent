import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { IndustrialButton } from "../components/ui/IndustrialButton";
import { IndustrialCard } from "../components/ui/IndustrialCard";
import { ScreenContainer } from "../components/ui/ScreenContainer";
import { StatusBadge } from "../components/ui/StatusBadge";
import { industrialTheme } from "../components/ui/industrial-theme";
import { apiGet, apiPost } from "../lib/api";
import { RepairTicket } from "../types/operations";

export default function RepairsScreen() {
  const [technicianId, setTechnicianId] = useState("tech_01");
  const [serialCode, setSerialCode] = useState("");
  const [ticketId, setTicketId] = useState("");
  const [queue, setQueue] = useState<RepairTicket[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadQueue = async () => {
    try {
      setError(null);
      const data = await apiGet<RepairTicket[]>(`/repairs/queue?technician_id=${encodeURIComponent(technicianId)}`);
      setQueue(data);
    } catch (queueError) {
      setError(queueError instanceof Error ? queueError.message : "Queue load failed");
    }
  };

  const startRepair = async () => {
    try {
      setError(null);
      const ticket = await apiPost<RepairTicket>("/repairs/start", {
        company_id: "REDIX-01",
        warehouse_id: "WH-MAIN",
        serial_code: serialCode.trim().toUpperCase(),
        technician_id: technicianId,
      });
      setTicketId(ticket.ticket_id);
      setMessage(`Started ${ticket.ticket_id}`);
      await loadQueue();
    } catch (startError) {
      setError(startError instanceof Error ? startError.message : "Repair start failed");
    }
  };

  const logWork = async () => {
    try {
      setError(null);
      const response = await apiPost<{ message: string }>(`/repairs/${ticketId}/log`, {
        stage: "REPAIR",
        action: "BOARD_RESEAT",
        notes: "Re-seated components and replaced thermal paste",
        used_parts: ["PN-THERMAL-01"],
        worked_minutes: 25,
        technician_id: technicianId,
      });
      setMessage(response.message);
      await loadQueue();
    } catch (workError) {
      setError(workError instanceof Error ? workError.message : "Work log failed");
    }
  };

  return (
    <ScreenContainer title="Repairs" subtitle="Technician queue, actions, and closure readiness">
      <IndustrialCard title="Technician Context" subtitle="Repair tickets in active warehouse">
        <TextInput testID="repair-tech" style={styles.input} value={technicianId} onChangeText={setTechnicianId} placeholder="Technician ID" placeholderTextColor="#71717A" />
        <IndustrialButton testID="repair-load-queue" label="Load Queue" icon={<MaterialCommunityIcons name="clipboard-list-outline" color="#09090B" size={16} />} onPress={loadQueue} />
      </IndustrialCard>

      <IndustrialCard title="Start / Log Work" subtitle="Diagnosis → Repair → Testing → QA">
        <TextInput testID="repair-serial" style={styles.input} value={serialCode} onChangeText={setSerialCode} placeholder="Scan serial for repair" placeholderTextColor="#71717A" />
        <IndustrialButton testID="repair-start" label="Start Ticket" onPress={startRepair} disabled={!serialCode.trim()} />
        <View style={styles.spacer} />
        <TextInput testID="repair-ticket" style={styles.input} value={ticketId} onChangeText={setTicketId} placeholder="Ticket ID" placeholderTextColor="#71717A" />
        <IndustrialButton testID="repair-log" label="Log Work Step" icon={<MaterialCommunityIcons name="wrench-outline" color="#09090B" size={16} />} onPress={logWork} disabled={!ticketId.trim()} />
      </IndustrialCard>

      <IndustrialCard title="Queue Snapshot" subtitle={`${queue.length} open tickets`}>
        {queue.slice(0, 4).map((ticket) => (
          <View key={ticket.ticket_id} style={styles.queueRow}>
            <StatusBadge text={ticket.stage} type="warning" />
            <Text style={styles.queueText}>{ticket.ticket_id} · {ticket.serial_code}</Text>
          </View>
        ))}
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
  spacer: {
    height: industrialTheme.spacing.sm,
  },
  queueRow: {
    marginTop: industrialTheme.spacing.sm,
    gap: industrialTheme.spacing.xs,
  },
  queueText: {
    color: industrialTheme.colors.textSecondary,
    fontFamily: "monospace",
    fontSize: 13,
  },
  errorText: {
    color: industrialTheme.colors.error,
  },
});
