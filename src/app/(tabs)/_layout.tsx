import { useAppSelector } from "@/hooks/use-app-selector";
import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform, StyleSheet, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RootLayout() {
  const isAndroid = Platform.OS === "android";
  const { mode } = useAppSelector((state) => state.theme);
  const router = useRouter();
  const colorScheme = useColorScheme();

  return (
    <SafeAreaView
      style={styles.container}
      edges={isAndroid ? ["bottom", "top"] : []}
    >
      <Tabs
        backBehavior="initialRoute"
        screenOptions={{
          headerTitleAlign: "center",
          headerStyle: { backgroundColor: "#ffffff" },
          headerTitleStyle: { color: "#000000" },
          headerStatusBarHeight: 0,
          tabBarStyle: {
            height: 80,
            paddingTop: 10,
          },
        }}
      >
        <Tabs.Screen
          name="task-list"
          options={{
            headerTitle: "Task Lists",
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons
                name={
                  focused
                    ? "checkmark-done-circle"
                    : "checkmark-done-circle-outline"
                }
                size={size}
                color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            headerTitle: "Profile Screen",
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons
                name={focused ? "person-circle" : "person-circle-outline"}
                size={size}
                color={color}
              />
            ),
          }}
        />
      </Tabs>

      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
