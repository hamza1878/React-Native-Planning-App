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
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  FlatList,
  Image,
  ActivityIndicator,
} from "react-native";
import { BottomNavigationC } from "./BottomNavigationPropsC";
import { useAuth } from "@/constants/AuthContext";
import CustomAlert from "@/components/CustomAlert";

const YOUR_COMPUTER_IP = "192.168.1.12";
const API_URL = `http://${YOUR_COMPUTER_IP}:3000`;

type AlertType = "info" | "success" | "error";

interface Employee {
  id: number;
  nom: string;
  email: string;
  image: string;
}

export default function CreateTaskForm() {
  const { user } = useAuth();
  const params = useLocalSearchParams();
  const projectId = params.project_id as string;

  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    responsable_id: "",
    debut: "",
    fin: "",
  });

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showEmployeeList, setShowEmployeeList] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(true);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<AlertType>("info");

  const showAlert = (message: string, type: AlertType = "info") => {
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
  };

  // Fetch all employees
  useEffect(() => {
    fetchEmployees();
  }, []);

  // Check if project_id is provided
  useEffect(() => {
    if (!projectId) {
      showAlert("Project ID is missing. Please select a project first.", "error");
      setTimeout(() => {
        router.back();
      }, 2000);
    }
  }, [projectId]);

  // Filter employees based on search
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredEmployees(employees);
    } else {
      const filtered = employees.filter(
        (emp) =>
          emp.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
          emp.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredEmployees(filtered);
    }
  }, [searchQuery, employees]);

  const fetchEmployees = async () => {
    try {
      // ✅ Updated endpoint to match your backend
      const response = await fetch(`${API_URL}/api/employees`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        const data = await response.json();
        setEmployees(data);
        setFilteredEmployees(data);
      } else {
        showAlert("Failed to load employees", "error");
      }
    } catch (error) {
      console.error("Fetch employees error:", error);
      showAlert(
        `Cannot connect to server at ${API_URL}. Please check:\n1. Server is running\n2. Both devices are on the same WiFi`,
        "error"
      );
    } finally {
      setIsLoadingEmployees(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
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

  const handleSelectEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setFormData((prev) => ({ ...prev, responsable_id: employee.id.toString() }));
    setSearchQuery(employee.nom);
    setShowEmployeeList(false);
  };

  const handleSubmit = async () => {
  // Validation
  if (!projectId) {
    showAlert("Project ID is missing. Please go back and select a project.", "error");
    return;
  }

  if (!formData.titre || !formData.description || !formData.debut || !formData.fin) {
    showAlert("Please fill in all required fields", "error");
    return;
  }

  if (!selectedEmployee) {
    showAlert("Please select an employee", "error");
    return;
  }

  // Validate date format
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(formData.debut) || !dateRegex.test(formData.fin)) {
    showAlert("Please enter dates in YYYY-MM-DD format", "error");
    return;
  }

  // Get today's date at midnight
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startDate = new Date(formData.debut);
  const endDate = new Date(formData.fin);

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
      // ✅ Updated endpoint to match your backend
      const response = await fetch(`${API_URL}/api/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          project_id: projectId,
          titre: formData.titre,
          description: formData.description,
          responsable_id: parseInt(formData.responsable_id), // ✅ Convert to number
          debut: formData.debut,
          fin: formData.fin,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        showAlert(
          `Task "${formData.titre}" created and assigned to ${selectedEmployee.nom}!`,
          "success"
        );

        setTimeout(() => {
          router.back();
        }, 1500);
      } else {
        const errorMsg = data.message || data.error || "Failed to create task";
        showAlert(errorMsg, "error");
      }
    } catch (error) {
      console.error("Create task error:", error);
      showAlert(
        `Cannot connect to server at ${API_URL}. Please check:\n1. Server is running\n2. Both devices are on the same WiFi`,
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const renderEmployeeItem = ({ item }: { item: Employee }) => (
    <TouchableOpacity
      style={styles.employeeItem}
      onPress={() => handleSelectEmployee(item)}
    >
      <Image
        source={{ uri: item.image || "https://via.placeholder.com/50" }}
        style={styles.employeeImage}
      />
      <View style={styles.employeeInfo}>
        <Text style={styles.employeeName}>{item.nom}</Text>
        <Text style={styles.employeeEmail}>{item.email}</Text>
      </View>
      <Ionicons name="checkmark-circle" size={24} color="#0A84FF" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create New Task</Text>
        </View>

        {/* Project ID Display */}
        {projectId && (
          <View style={styles.projectIdBadge}>
            <Text style={styles.projectIdText}>Project #{projectId}</Text>
          </View>
        )}

        <View style={styles.formContainer}>
          {/* Task Title */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Task Title *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter task title"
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
              placeholder="Enter task description"
              placeholderTextColor="#666"
              value={formData.description}
              onChangeText={(value) => handleInputChange("description", value)}
              multiline
              numberOfLines={4}
              editable={!isLoading}
            />
          </View>

          {/* Employee Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Assign to Employee *</Text>
            <TouchableOpacity
              style={[styles.input, styles.selectButton]}
              onPress={() => setShowEmployeeList(!showEmployeeList)}
              disabled={isLoading}
            >
              <View style={styles.selectContent}>
                <Text style={selectedEmployee ? styles.selectedText : styles.placeholderText}>
                  {selectedEmployee
                    ? selectedEmployee.nom
                    : "Select an employee"}
                </Text>
                <Ionicons 
                  name={showEmployeeList ? "chevron-up" : "chevron-down"} 
                  size={20} 
                  color="#0A84FF" 
                />
              </View>
              {selectedEmployee && (
                <Text style={styles.selectedEmail}>{selectedEmployee.email}</Text>
              )}
            </TouchableOpacity>

            {/* Employee Search & List */}
            {showEmployeeList && (
              <View style={styles.employeeListContainer}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search employees..."
                  placeholderTextColor="#666"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />

                {isLoadingEmployees ? (
                  <ActivityIndicator size="large" color="#0A84FF" style={styles.loader} />
                ) : filteredEmployees.length === 0 ? (
                  <View style={styles.noEmployeesContainer}>
                    <Ionicons name="people-outline" size={48} color="#666" />
                    <Text style={styles.noEmployeesText}>No employees found</Text>
                  </View>
                ) : (
                  <FlatList
                    data={filteredEmployees}
                    renderItem={renderEmployeeItem}
                    keyExtractor={(item) => item.id.toString()}
                    style={styles.employeeList}
                    nestedScrollEnabled
                  />
                )}
              </View>
            )}
          </View>

          {/* Start Date */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Start Date * (YYYY-MM-DD)</Text>
            <View style={styles.dateInputContainer}>
              <Ionicons name="calendar-outline" size={20} color="#0A84FF" style={styles.dateIcon} />
              <TextInput
                  style={[styles.input, styles.dateInput]}
                  placeholder="2025-12-03"
                  placeholderTextColor="#666"
                  value={formData.debut}
                  onChangeText={(value) => handleDateChange("debut", value)}
                  keyboardType="numeric"
                  maxLength={10}
                  editable={!isLoading}
                />
            </View>
          </View>

          {/* End Date */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>End Date * (YYYY-MM-DD)</Text>
            <View style={styles.dateInputContainer}>
              <Ionicons name="calendar-outline" size={20} color="#0A84FF" style={styles.dateIcon} />
              <TextInput
                  style={[styles.input, styles.dateInput]}
                  placeholder="2025-12-31"
                  placeholderTextColor="#666"
                  value={formData.fin}
                  onChangeText={(value) => handleDateChange("fin", value)}
                  keyboardType="numeric"
                  maxLength={10}
                  editable={!isLoading}
                />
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
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>Create Task</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomNavigationC />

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
  content: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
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
  projectIdBadge: {
    backgroundColor: "#0A84FF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 20,
  },
  projectIdText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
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
  selectButton: {
    justifyContent: "center",
  },
  selectContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  placeholderText: {
    color: "#666",
    fontSize: 16,
  },
  selectedText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  selectedPoste: {
    color: "#0A84FF",
    fontSize: 14,
    marginTop: 4,
  },
  selectedEmail: {
    color: "#999",
    fontSize: 14,
    marginTop: 4,
  },
  dateInputContainer: {
    position: "relative",
  },
  dateIcon: {
    position: "absolute",
    left: 16,
    top: 18,
    zIndex: 1,
  },
  dateInput: {
    paddingLeft: 48,
  },
  employeeListContainer: {
    marginTop: 10,
    backgroundColor: "#1A1A1A",
    borderWidth: 1.5,
    borderColor: "#0A84FF",
    borderRadius: 12,
    maxHeight: 300,
    overflow: "hidden",
  },
  searchInput: {
    backgroundColor: "#2A2A2A",
    padding: 12,
    color: "#FFFFFF",
    fontSize: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#0A84FF",
  },
  employeeList: {
    maxHeight: 250,
  },
  employeeItem: {
    flexDirection: "row",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
    alignItems: "center",
  },
  employeeImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
    backgroundColor: "#333",
  },
  employeeInfo: {
    flex: 1,
  },
  employeeName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  employeeEmail: {
    color: "#999",
    fontSize: 14,
    marginTop: 4,
  },
  loader: {
    marginVertical: 20,
  },
  noEmployeesContainer: {
    alignItems: "center",
    padding: 30,
  },
  noEmployeesText: {
    color: "#999",
    textAlign: "center",
    marginTop: 12,
    fontSize: 16,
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
    justifyContent: "center",
    minHeight: 56,
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
});