import { colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
} from "react-native";
import { BottomNavigationC } from "./BottomNavigationPropsC";
import { useAuth } from "@/constants/AuthContext";
import CustomAlert from "@/components/CustomAlert";

// Your computer's IP address (same as login)
const YOUR_COMPUTER_IP = "192.168.1.12";
const API_URL = `http://${YOUR_COMPUTER_IP}:3000`;

type AlertType = "info" | "success" | "error";

export default function CreateProjectForm() {
  const { user } = useAuth(); // Get logged-in user
  
  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    date_debut: "",
    date_fin: "",
    priorite: "moyenne",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<AlertType>("info");

  const priorityOptions = ["faible", "moyenne", "haute"];

  const showAlert = (message: string, type: AlertType = "info") => {
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDateChange = (field: string, value: string) => {
    // Remove all non-numeric characters
    const numbers = value.replace(/\D/g, '');
    
    // Format as YYYY-MM-DD
    let formatted = numbers;
    if (numbers.length >= 4) {
      formatted = numbers.slice(0, 4);
      if (numbers.length >= 5) {
        formatted += '-' + numbers.slice(4, 6);
        if (numbers.length >= 7) {
          formatted += '-' + numbers.slice(6, 8);
        }
      }
    }
    
    setFormData(prev => ({ ...prev, [field]: formatted }));
  };

  const handleSubmit = async () => {
    // Basic validation
    if (!formData.titre || !formData.description || !formData.date_debut || !formData.date_fin) {
      showAlert("Please fill in all required fields", "error");
      return;
    }

    // Validate date format (basic check)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(formData.date_debut) || !dateRegex.test(formData.date_fin)) {
      showAlert("Please enter dates in YYYY-MM-DD format", "error");
      return;
    }

    // Get today's date at midnight (to compare only dates, not times)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = new Date(formData.date_debut);
    const endDate = new Date(formData.date_fin);

    // Check if start date is today or in the future
    if (startDate < today) {
      showAlert("Start date must be today (December 3, 2025) or later", "error");
      return;
    }

    // Check if end date is today or in the future
    if (endDate < today) {
      showAlert("End date must be today (December 3, 2025) or later", "error");
      return;
    }

    // Check if end date is after start date
    if (endDate < startDate) {
      showAlert("End date must be after start date", "error");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          chef_id: user?.id, // Use logged-in user's ID
        }),
      });

      const data = await response.json();

      if (response.ok) {
        showAlert("Project created successfully!", "success");
        
        // Navigate back after short delay
        setTimeout(() => {
          router.back();
        }, 1500);
      } else {
        const errorMsg = data.error || "Failed to create project";
        showAlert(errorMsg, "error");
      }
    } catch (error) {
      console.error("Create project error:", error);
      showAlert(
        `Cannot connect to server at ${API_URL}. Please check:\n1. Server is running\n2. Both devices are on the same WiFi`,
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Main Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create New Project</Text>
        </View>

        <View style={styles.formContainer}>
          {/* Project Title */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Project Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter project title"
              placeholderTextColor="#666"
              value={formData.titre}
              onChangeText={(value) => handleInputChange("titre", value)}
              editable={!isLoading}
            />
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Enter project description"
              placeholderTextColor="#666"
              value={formData.description}
              onChangeText={(value) => handleInputChange("description", value)}
              multiline
              numberOfLines={4}
              editable={!isLoading}
            />
          </View>

          {/* Start Date */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Start Date * (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="2025-12-03"
              placeholderTextColor="#666"
              value={formData.date_debut}
              onChangeText={(value) => handleDateChange("date_debut", value)}
              keyboardType="numeric"
              maxLength={10}
              editable={!isLoading}
            />
          </View>

          {/* End Date */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>End Date * (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="2025-12-31"
              placeholderTextColor="#666"
              value={formData.date_fin}
              onChangeText={(value) => handleDateChange("date_fin", value)}
              keyboardType="numeric"
              maxLength={10}
              editable={!isLoading}
            />
          </View>

          {/* Priority */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Priority</Text>
            <View style={styles.priorityContainer}>
              {priorityOptions.map((priority) => (
                <TouchableOpacity
                  key={priority}
                  style={[
                    styles.priorityButton,
                    formData.priorite === priority && styles.priorityButtonActive,
                  ]}
                  onPress={() => handleInputChange("priorite", priority)}
                  disabled={isLoading}
                >
                  <Text
                    style={[
                      styles.priorityText,
                      formData.priorite === priority && styles.priorityTextActive,
                    ]}
                  >
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            activeOpacity={0.8}
            disabled={isLoading}
          >
            <LinearGradient
              colors={isLoading ? ["#666", "#444"] : ["#0A84FF", "#0066CC"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.submitGradient}
            >
              <Text style={styles.submitText}>
                {isLoading ? "Creating..." : "Create Project"}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <BottomNavigationC />

      {/* Custom Alert */}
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
  content: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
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
  formContainer: {
    paddingBottom: 40,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#1A1A1A",
    borderWidth: 1.5,
    borderColor: "#0A84FF",
    borderRadius: 12,
    padding: 16,
    color: "#FFFFFF",
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  priorityContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  priorityButton: {
    flex: 1,
    backgroundColor: "#1A1A1A",
    borderWidth: 1.5,
    borderColor: "#0A84FF",
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 4,
    alignItems: "center",
  },
  priorityButtonActive: {
    backgroundColor: "#0A84FF",
  },
  priorityText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  priorityTextActive: {
    fontWeight: "700",
  },
  submitButton: {
    marginTop: 20,
    borderRadius: 12,
    overflow: "hidden",
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitGradient: {
    padding: 18,
    alignItems: "center",
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
});