import { colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { BottomNavigationC } from "./BottomNavigationPropsC";
import { useAuth } from "@/constants/AuthContext";
import CustomAlert from "@/components/CustomAlert";

const YOUR_COMPUTER_IP = "192.168.1.12";
const API_URL = `http://${YOUR_COMPUTER_IP}:3000`;

type AlertType = "info" | "success" | "error";

interface Project {
  id: number;
  titre: string;
  description: string;
  chef_id: number;
  date_debut: string;
  date_fin: string;
  priorite: string;
  statut: string;
}

export default function ProjectListScreen() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<AlertType>("info");

  const showAlert = (message: string, type: AlertType = "info") => {
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch(`${API_URL}/api/projects`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        const data = await response.json();
        // Filter projects for current chef
        const myProjects = data.filter((p: Project) => p.chef_id === user?.id);
        setProjects(myProjects);
      } else {
        showAlert("Failed to load projects", "error");
      }
    } catch (error) {
      console.error("Fetch projects error:", error);
      showAlert("Cannot connect to server", "error");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchProjects();
  };

  const handleCreateTask = (projectId: number, projectTitle: string) => {
    router.push({
      pathname: "/tabs_Chef/CreateTaskForm",
      params: { 
        project_id: projectId.toString(),
        project_title: projectTitle 
      }
    });
  };

  const handleViewProject = (projectId: number) => {
    // Navigate to project details (you can create this later)
    showAlert("Project details coming soon!", "info");
  };

  const getPriorityColor = (priorite: string) => {
    switch (priorite?.toLowerCase()) {
      case "haute": return "#FF3B30";
      case "moyenne": return "#FF9500";
      case "faible": return "#34C759";
      default: return "#0A84FF";
    }
  };

  const getStatusColor = (statut: string) => {
    switch (statut?.toLowerCase()) {
      case "terminé": return "#34C759";
      case "en cours": return "#0A84FF";
      case "en attente": return "#FF9500";
      default: return "#8E8E93";
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", { 
      day: "2-digit", 
      month: "short", 
      year: "numeric" 
    });
  };

  const renderProjectCard = (project: Project) => (
    <View key={project.id} style={styles.projectCard}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.projectTitle} numberOfLines={1}>
            {project.titre}
          </Text>
          <View style={styles.badges}>
            <View style={[styles.badge, { backgroundColor: getPriorityColor(project.priorite) }]}>
              <Text style={styles.badgeText}>{project.priorite}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: getStatusColor(project.statut) }]}>
              <Text style={styles.badgeText}>{project.statut || "En attente"}</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => handleViewProject(project.id)}
        >
          <Ionicons name="eye-outline" size={24} color="#0A84FF" />
        </TouchableOpacity>
      </View>

      {/* Description */}
      <Text style={styles.projectDescription} numberOfLines={2}>
        {project.description}
      </Text>

      {/* Dates */}
      <View style={styles.datesContainer}>
        <View style={styles.dateItem}>
          <Ionicons name="calendar-outline" size={16} color="#0A84FF" />
          <Text style={styles.dateLabel}>Début:</Text>
          <Text style={styles.dateValue}>{formatDate(project.date_debut)}</Text>
        </View>
        <View style={styles.dateItem}>
          <Ionicons name="calendar-outline" size={16} color="#FF3B30" />
          <Text style={styles.dateLabel}>Fin:</Text>
          <Text style={styles.dateValue}>{formatDate(project.date_fin)}</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleCreateTask(project.id, project.titre)}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={["#0A84FF", "#0066CC"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientButton}
          >
            <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Create Task</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Projects</Text>
          <Text style={styles.headerSubtitle}>
            {projects.length} {projects.length === 1 ? "project" : "projects"}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push("/tabs_Chef/CreateProjectForm")}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#0A84FF" />
          <Text style={styles.loadingText}>Loading projects...</Text>
        </View>
      ) : projects.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="folder-open-outline" size={80} color="#666" />
          <Text style={styles.emptyTitle}>No Projects Yet</Text>
          <Text style={styles.emptySubtitle}>
            Create your first project to get started
          </Text>
          <TouchableOpacity
            style={styles.createFirstButton}
            onPress={() => router.push("/tabs_Chef/CreateProjectForm")}
          >
            <LinearGradient
              colors={["#0A84FF", "#0066CC"]}
              style={styles.createFirstGradient}
            >
              <Ionicons name="add" size={24} color="#FFFFFF" />
              <Text style={styles.createFirstText}>Create Project</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#0A84FF"
            />
          }
        >
          {projects.map(renderProjectCard)}
        </ScrollView>
      )}

      {/* Bottom Navigation */}
      <BottomNavigationC />

      {/* Custom Alert */}
      <CustomAlert
        visible={alertVisible}
        title={
          alertType === "success" ? "Success" : alertType === "error" ? "Error" : "Information"
        }
        message={alertMessage}
        onClose={() => setAlertVisible(false)}
      />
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
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#999",
    marginTop: 4,
  },
  addButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#0A84FF",
    justifyContent: "center",
    alignItems: "center",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  loadingText: {
    color: "#999",
    fontSize: 16,
    marginTop: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginTop: 20,
  },
  emptySubtitle: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
    marginTop: 8,
  },
  createFirstButton: {
    marginTop: 30,
    borderRadius: 12,
    overflow: "hidden",
  },
  createFirstGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    gap: 8,
  },
  createFirstText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 100,
  },
  projectCard: {
    backgroundColor: "#1A1A1A",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  headerLeft: {
    flex: 1,
  },
  projectTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  badges: {
    flexDirection: "row",
    gap: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  iconButton: {
    padding: 8,
  },
  projectDescription: {
    fontSize: 14,
    color: "#999",
    lineHeight: 20,
    marginBottom: 16,
  },
  datesContainer: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#2A2A2A",
  },
  dateItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateLabel: {
    fontSize: 12,
    color: "#999",
  },
  dateValue: {
    fontSize: 12,
    color: "#FFFFFF",
    fontWeight: "600",
  },
  cardActions: {
    marginTop: 12,
  },
  actionButton: {
    borderRadius: 12,
    overflow: "hidden",
  },
  gradientButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 8,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});