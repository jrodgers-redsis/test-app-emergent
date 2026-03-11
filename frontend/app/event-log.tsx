import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { IndustrialButton } from "../components/ui/IndustrialButton";
import { IndustrialCard } from "../components/ui/IndustrialCard";
import { ScreenContainer } from "../components/ui/ScreenContainer";
import { StatusBadge } from "../components/ui/StatusBadge";
import { industrialTheme } from "../components/ui/industrial-theme";
import { apiGet } from "../lib/api";
import { EventRecord } from "../types/operations";

export default function EventLogScreen() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = async () => {
    try {
      setError(null);
      const data = await apiGet<EventRecord[]>("/events?limit=40");
      setEvents(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Failed to load events");
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  return (
    <ScreenContainer title="Event Log" subtitle="Immutable operational audit trail">
      <IndustrialButton
        testID="events-refresh"
        label="Refresh Events"
        icon={<MaterialCommunityIcons name="refresh" color="#09090B" size={16} />}
        onPress={loadEvents}
        style={styles.refreshButton}
      />

      <IndustrialCard title="Recent Events" subtitle={`${events.length} loaded`}>
        {events.slice(0, 12).map((event) => (
          <View key={event.event_id} style={styles.eventRow}>
            <StatusBadge text={event.event_type} type="info" />
            <Text style={styles.eventMeta}>{event.entity_type}: {event.entity_ref}</Text>
            <Text style={styles.eventMeta}>{event.actor_id} · {event.occurred_at}</Text>
          </View>
        ))}
      </IndustrialCard>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  refreshButton: {
    marginBottom: industrialTheme.spacing.md,
  },
  eventRow: {
    paddingVertical: industrialTheme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: industrialTheme.colors.border,
    gap: industrialTheme.spacing.xs,
  },
  eventMeta: {
    color: industrialTheme.colors.textSecondary,
    fontSize: 12,
    fontFamily: "monospace",
  },
  errorText: {
    color: industrialTheme.colors.error,
  },
});
