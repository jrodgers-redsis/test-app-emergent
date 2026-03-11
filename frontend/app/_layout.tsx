import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#09090B" },
          headerTintColor: "#FAFAFA",
          headerShadowVisible: false,
          contentStyle: { backgroundColor: "#09090B" },
          headerTitleStyle: { fontWeight: "700" },
        }}
      />
    </>
  );
}
