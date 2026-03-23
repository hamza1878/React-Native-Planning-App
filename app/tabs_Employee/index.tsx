import { colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ClipboardText, House } from "phosphor-react-native";
import { BottomNavigation } from '@/components/BottomNavigationProps';

import React from "react";
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type IconName = keyof typeof Ionicons.glyphMap;

interface MenuItem {
  id: number;
  icon: IconName;
  label: string;
  screen: string;
}

export default function App() {
  const menuItems: MenuItem[] = [
    {
      id: 1,
      icon: "person-circle-outline",
      label: "My Profile",
      screen: "", // Updated to use expo-router path format
    },
    { 
      id: 2, 
      icon: "calendar-outline", 
      label: "Calendar", 
      screen: "/calendar" // Updated to use expo-router path format
    },
    { id: 3, icon: "car-outline", label: "My tasks", screen: "Tasks" },
    { id: 4, icon: "create-outline", label: "Create Job", screen: "CreateJob" },
    { id: 5, icon: "document-text-outline", label: "My Jobs", screen: "Jobs" },
    { id: 6, icon: "cash-outline", label: "My Income", screen: "Income" },
  ];

  const handlePress = (screen: string): void => {
    console.log(`Navigate to ${screen}`);
    // Navigate to the specified screen
    router.push(screen as any);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Main Content */}
      <View style={styles.content}>
        <View style={styles.gridContainer}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuCard}
              onPress={() => handlePress(item.screen)}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={["rgba(0, 122, 255, 0.1)", "rgba(0, 122, 255, 0.05)"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardGradient}
              >
                <View style={styles.cardContent}>
                  <Ionicons name={item.icon} size={32} color="#FFFFFF" />
                  <Text style={styles.cardText}>{item.label}</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Bottom Navigation */}
      <BottomNavigation />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D0D0D",
  },
  hexContainer: {
    position: "absolute",
    top: -50,
    right: -30,
    width: 300,
    height: 400,
  },
  hexagon: {
    position: "absolute",
    width: 90,
    height: 90,
    transform: [{ rotate: "30deg" }],
    borderRadius: 12,
  },
  content: {
    flex: 1,
    paddingTop: 80,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  menuCard: {
    width: "48%",
    height: 110,
    marginBottom: 16,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "#0A84FF",
  },
  cardGradient: {
    flex: 1,
    backgroundColor: "#1A1A1A",
  },
  cardContent: {
    flex: 1,
    padding: 16,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  cardText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
    marginTop: 8,
  },
  bottomNav: {
    flexDirection: "row",
    backgroundColor: "#1A1A1A",
    paddingVertical: 15,
    paddingHorizontal: 30,
    justifyContent: "space-between",
    alignItems: "center",

    borderTopWidth: 1,
    borderTopColor: "#2A2A2A",

    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    overflow: "hidden",
  },

  navItem: {
    padding: 10,
  },
});