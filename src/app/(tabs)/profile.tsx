import { useAppDispatch, useAppSelector } from "@/hooks/use-app-selector";
import { signOutUser } from "@/services/auth-services";
import { logout } from "@/slices/auth/auth-slice";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Alert,
  Appearance,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

const ProfileScreen = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const router = useRouter();
  const colorScheme = useColorScheme();

  const toggleTheme = () => {
    const nextTheme = colorScheme === "dark" ? "light" : "dark";
    Appearance.setColorScheme(nextTheme);
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await signOutUser();
          dispatch(logout());
          router.replace("/");
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={40} color="#fff" />
        </View>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>

        <TouchableOpacity style={styles.menuItem} onPress={() => toggleTheme()}>
          <Ionicons
            name={colorScheme === "light" ? "sunny-outline" : "moon-outline"}
            size={24}
            color="#6200ee"
          />
          <Text style={styles.menuText}>
            {colorScheme === "light" ? "Light Mode" : "Dark Mode"}
          </Text>
          <Ionicons
            name={
              colorScheme === "light" ? "chevron-forward" : "chevron-forward"
            }
            size={20}
            color="#999"
            style={styles.menuIcon}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.versionText}>Version 1.0.0</Text>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={24} color="#b00020" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#6200ee",
    padding: 32,
    alignItems: "center",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  email: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "500",
  },
  section: {
    backgroundColor: "#fff",
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#999",
    marginBottom: 12,
    textTransform: "uppercase",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
    color: "#000",
  },
  menuIcon: {
    marginLeft: "auto",
  },
  versionText: {
    fontSize: 14,
    color: "#666",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginTop: 32,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    justifyContent: "center",
  },
  logoutText: {
    fontSize: 18,
    color: "#b00020",
    marginLeft: 12,
    fontWeight: "500",
  },
});

export default ProfileScreen;
