import { colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from "react-native";
import { BottomNavigationC } from "./BottomNavigationPropsC";
import { useAuth } from "@/constants/AuthContext";

type IconName = keyof typeof Ionicons.glyphMap;

interface MenuItem {
  id: number;
  icon: IconName;
  label: string;
  screen: string;
  color: string;
}

export default function ChefDashboard() {
  const { user } = useAuth();

  const menuItems: MenuItem[] = [
    {
      id: 1,
      icon: "folder-open-outline",
      label: "My Projects",
      screen: "/tabs_Chef/ProjectListScreen",
      color: "#0A84FF",
    },
    {
      id: 2,
      icon: "add-circle-outline",
      label: "Create Project",
      screen: "/tabs_Chef/CreateProjectForm",
      color: "#34C759",
    },
    {
      id: 3,
      icon: "list-outline",
      label: "All Tasks",
      screen: "/tabs_Chef/TaskListScreen",
      color: "#FF9500",
    },
    {
      id: 4,
      icon: "people-outline",
      label: "Employees",
      screen: "/tabs_Chef/EmployeeListScreen",
      color: "#AF52DE",
    },
    {
      id: 5,
      icon: "calendar-outline",
      label: "Calendar",
      screen: "/tabs_Chef/CalendarScreen",
      color: "#FF3B30",
    },
    {
      id: 6,
      icon: "person-circle-outline",
      label: "My Profile",
      screen: "/tabs_Chef/ProfileScreen",
      color: "#5856D6",
    },
  ];

  const handlePress = (screen: string): void => {
    console.log(`Navigate to ${screen}`);
    router.push(screen as any);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.nom || "Chef"}</Text>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={28} color="#FFFFFF" />
          <View style={styles.notificationBadge}>
            <Text style={styles.notificationBadgeText}>3</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <LinearGradient
              colors={["#0A84FF", "#0066CC"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statGradient}
            >
              <Ionicons name="folder-outline" size={32} color="#FFFFFF" />
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statLabel}>Projects</Text>
            </LinearGradient>
          </View>

          <View style={styles.statCard}>
            <LinearGradient
              colors={["#34C759", "#28A745"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statGradient}
            >
              <Ionicons name="checkmark-circle-outline" size={32} color="#FFFFFF" />
              <Text style={styles.statNumber}>48</Text>
              <Text style={styles.statLabel}>Tasks</Text>
            </LinearGradient>
          </View>

          <View style={styles.statCard}>
            <LinearGradient
              colors={["#AF52DE", "#8E44AD"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statGradient}
            >
              <Ionicons name="people-outline" size={32} color="#FFFFFF" />
              <Text style={styles.statNumber}>24</Text>
              <Text style={styles.statLabel}>Team</Text>
            </LinearGradient>
          </View>
        </View>

        {/* Menu Grid */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.gridContainer}>
            {menuItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.menuCard}
                onPress={() => handlePress(item.screen)}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={[`${item.color}20`, `${item.color}10`]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.cardGradient}
                >
                  <View style={styles.cardContent}>
                    <View style={[styles.iconCircle, { backgroundColor: `${item.color}30` }]}>
                      <Ionicons name={item.icon} size={28} color={item.color} />
                    </View>
                    <Text style={styles.cardText}>{item.label}</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.recentSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.activityCard}>
            <View style={styles.activityIcon}>
              <Ionicons name="checkmark-circle" size={24} color="#34C759" />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityTitle}>Task Completed</Text>
              <Text style={styles.activitySubtitle}>
                "UI Design" was marked as complete
              </Text>
              <Text style={styles.activityTime}>2 hours ago</Text>
            </View>
          </View>

          <View style={styles.activityCard}>
            <View style={styles.activityIcon}>
              <Ionicons name="person-add" size={24} color="#0A84FF" />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityTitle}>New Team Member</Text>
              <Text style={styles.activitySubtitle}>
                John Doe joined the team
              </Text>
              <Text style={styles.activityTime}>5 hours ago</Text>
            </View>
          </View>

          <View style={styles.activityCard}>
            <View style={styles.activityIcon}>
              <Ionicons name="folder" size={24} color="#FF9500" />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityTitle}>Project Created</Text>
              <Text style={styles.activitySubtitle}>
                "Mobile App Redesign" started
              </Text>
              <Text style={styles.activityTime}>1 day ago</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <BottomNavigationC />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D0D0D",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 16,
    color: "#999",
  },
  userName: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
    marginTop: 4,
  },
  notificationButton: {
    position: "relative",
    padding: 8,
  },
  notificationBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "#FF3B30",
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 30,
  },
  statCard: {
    flex: 1,
    height: 120,
    borderRadius: 16,
    overflow: "hidden",
  },
  statGradient: {
    flex: 1,
    padding: 16,
    justifyContent: "space-between",
  },
  statNumber: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  statLabel: {
    fontSize: 12,
    color: "#FFFFFF",
    opacity: 0.9,
  },
  menuSection: {
    paddingHorizontal: 24,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    color: "#0A84FF",
    fontWeight: "600",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  menuCard: {
    width: "48%",
    height: 120,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  cardGradient: {
    flex: 1,
    backgroundColor: "#1A1A1A",
  },
  cardContent: {
    flex: 1,
    padding: 16,
    justifyContent: "space-between",
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  cardText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  recentSection: {
    paddingHorizontal: 24,
  },
  activityCard: {
    flexDirection: "row",
    backgroundColor: "#1A1A1A",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#2A2A2A",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  activitySubtitle: {
    fontSize: 14,
    color: "#999",
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: "#666",
  },
});