import { colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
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
} from "react-native";
import { BottomNavigationC } from "./BottomNavigationPropsC";
import CustomAlert from "@/components/CustomAlert";

const YOUR_COMPUTER_IP = "192.168.1.12";
const API_URL = `http://${YOUR_COMPUTER_IP}:3000`;

type AlertType = "info" | "success" | "error";

interface Task {
  id: number;
  project_id: number;
  titre: string;
  description: string;
  responsable_id: number;
  debut: string;
  fin: string;
  statut: string;
  progression: number;
}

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

export default function ProjectDetailsScreen() {
  const params = useLocalSearchParams();
  const projectId = params.project_id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<AlertType>("info");

  const showAlert = (message: string, type: AlertType = "info") => {
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
  };

  useEffect(() => {
    if (projectId) {
      fetchProjectDetails();
      fetchTasks();
    }
  }, [projectId]);

  const fetchProjectDetails = async () => {
    try {
      const response = await fetch(`${API_URL}/api/projects/${projectId}`);
      if (response.ok) {
        const data = await response.json();
        setProject(data);
      }
    } catch (error) {
      console.error("Error fetching project:", error);
      showAlert("Failed to load project details", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await fetch(`${API_URL}/api/tasks/project/${projectId}`);
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const handleCreateTask = () => {
    router.push({
      pathname: "/tabs_Chef/CreateTaskForm",
      params: { 
        project_id: projectId,
        project_title: project?.titre 
      }
    });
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

  const getStatusColor = (statut: string) => {
    switch (statut?.toLowerCase()) {
      case "terminé": return "#34C759";
      case "en cours": return "#0A84FF";
      case "en attente": return "#FF9500";
      default: return "#8E8E93";
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#0A84FF" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!project) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Project not found</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Project Details</Text>
        </View>

        {/* Project Info Card */}
        <View style={styles.projectCard}>
          <Text style={styles.projectTitle}>{project.titre}</Text>
          <Text style={styles.projectDescription}>{project.description}</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="calendar-outline" size={20} color="#0A84FF" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Start Date</Text>
                <Text style={styles.infoValue}>{formatDate(project.date_debut)}</Text>
              </View>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="calendar-outline" size={20} color="#FF3B30" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>End Date</Text>
                <Text style={styles.infoValue}>{formatDate(project.date_fin)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.statusRow}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(project.statut) }]}>
              <Text style={styles.statusText}>{project.statut || "En attente"}</Text>
            </View>
            <View style={styles.priorityBadge}>
              <Text style={styles.priorityText}>Priority: {project.priorite}</Text>
            </View>
          </View>
        </View>

        {/* Tasks Section */}
        <View style={styles.tasksSection}>
          <View style={styles.tasksSectionHeader}>
            <Text style={styles.tasksTitle}>
              Tasks ({tasks.length})
            </Text>
            <TouchableOpacity
              style={styles.addTaskButton}
              onPress={handleCreateTask}
            >
              <Ionicons name="add" size={24} color="#0A84FF" />
            </TouchableOpacity>
          </View>

          {tasks.length === 0 ? (
            <View style={styles.emptyTasks}>
              <Ionicons name="list-outline" size={60} color="#666" />
              <Text style={styles.emptyTasksText}>No tasks yet</Text>
              <TouchableOpacity
                style={styles.createTaskButton}
                onPress={handleCreateTask}
              >
                <LinearGradient
                  colors={["#0A84FF", "#0066CC"]}
                  style={styles.createTaskGradient}
                >
                  <Ionicons name="add" size={20} color="#FFFFFF" />
                  <Text style={styles.createTaskText}>Create First Task</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            tasks.map((task) => (
              <View key={task.id} style={styles.taskCard}>
                <View style={styles.taskHeader}>
                  <Text style={styles.taskTitle}>{task.titre}</Text>
                  <View style={[styles.taskStatus, { backgroundColor: getStatusColor(task.statut) }]}>
                    <Text style={styles.taskStatusText}>{task.statut}</Text>
                  </View>
                </View>
                <Text style={styles.taskDescription} numberOfLines={2}>
                  {task.description}
                </Text>
                <View style={styles.taskFooter}>
                  <View style={styles.taskDate}>
                    <Ionicons name="time-outline" size={16} color="#999" />
                    <Text style={styles.taskDateText}>
                      {formatDate(task.debut)} - {formatDate(task.fin)}
                    </Text>
                  </View>
                  {task.progression !== undefined && (
                    <Text style={styles.taskProgress}>{task.progression}%</Text>
                  )}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <BottomNavigationC />

      <CustomAlert
        visible={alertVisible}
        title={alertType === "success" ? "Success" : alertType === "error" ? "Error" : "Information"}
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
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  projectCard: {
    backgroundColor: "#1A1A1A",
    margin: 24,
    marginTop: 0,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  projectTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  projectDescription: {
    fontSize: 14,
    color: "#999",
    lineHeight: 20,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoTextContainer: {
    gap: 2,
  },
  infoLabel: {
    fontSize: 12,
    color: "#999",
  },
  infoValue: {
    fontSize: 14,
    color: "#FFFFFF",
    fontWeight: "600",
  },
  statusRow: {
    flexDirection: "row",
    gap: 10,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#2A2A2A",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  priorityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#2A2A2A",
  },
  priorityText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  tasksSection: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  tasksSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  tasksTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  addTaskButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1A1A1A",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#0A84FF",
  },
  emptyTasks: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyTasksText: {
    fontSize: 16,
    color: "#999",
    marginTop: 12,
    marginBottom: 20,
  },
  createTaskButton: {
    borderRadius: 12,
    overflow: "hidden",
  },
  createTaskGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  createTaskText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  taskCard: {
    backgroundColor: "#1A1A1A",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    flex: 1,
  },
  taskStatus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  taskStatusText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  taskDescription: {
    fontSize: 14,
    color: "#999",
    marginBottom: 12,
  },
  taskFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  taskDate: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  taskDateText: {
    fontSize: 12,
    color: "#999",
  },
  taskProgress: {
    fontSize: 14,
    color: "#0A84FF",
    fontWeight: "600",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#999",
    marginTop: 12,
  },
  errorText: {
    color: "#FF3B30",
    fontSize: 18,
    fontWeight: "600",
  },
  backText: {
    color: "#0A84FF",
    fontSize: 16,
    marginTop: 12,
  },
});