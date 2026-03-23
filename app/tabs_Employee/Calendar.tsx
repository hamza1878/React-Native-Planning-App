import { BottomNavigation } from "@/components/BottomNavigationProps";
import CustomAlert from "@/components/CustomAlert";
import { useAuth } from "@/constants/AuthContext";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import { scale } from "@/utils/styling";
import { useRouter } from "expo-router";
import {
  CaretLeft,
  CaretRight,
  CheckCircle,
  Clock,
  Coffee,
  XCircle,
} from "phosphor-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const YOUR_COMPUTER_IP = "192.168.1.12";
const API_URL = `http://${YOUR_COMPUTER_IP}:3000`;

type AlertType = "info" | "success" | "error";

type TaskEvent = {
  id: number;
  task_id: number;
  titre: string;
  date_event: string;
  type: string;
  statut: string;
  debut: string;
  fin: string;
  project_title?: string;
};

type CalendarDayType = {
  day: number;
  isCurrentMonth: boolean;
  hasEvent: boolean;
  date: string;
};

const Calendar = () => {
  const router = useRouter();
  const { user } = useAuth();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().getDate());
  const [tasks, setTasks] = useState<TaskEvent[]>([]);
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
    if (user?.id) {
      fetchUserTasks();
    }
  }, [user?.id, currentDate]);

  const fetchUserTasks = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_URL}/api/planning/${user?.id}`);

      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      } else {
        showAlert("Failed to load tasks", "error");
      }
    } catch (error) {
      console.error("Fetch tasks error:", error);
      showAlert("Cannot connect to server", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const updateTaskStatus = async (taskId: number, newStatus: string) => {
    try {
      const response = await fetch(`${API_URL}/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statut: newStatus }),
      });

      if (response.ok) {
        showAlert(`Task marked as ${newStatus}`, "success");
        fetchUserTasks(); // Refresh tasks
      } else {
        showAlert("Failed to update task", "error");
      }
    } catch (error) {
      console.error("Update task error:", error);
      showAlert("Cannot connect to server", "error");
    }
  };

  const handleTaskStatusChange = (taskId: number, currentStatus: string) => {
    Alert.alert("Update Task Status", "Choose task status:", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "In Progress",
        onPress: () => updateTaskStatus(taskId, "en cours"),
      },
      {
        text: "Completed",
        onPress: () => updateTaskStatus(taskId, "terminé"),
        style: "default",
      },
      {
        text: "Pending",
        onPress: () => updateTaskStatus(taskId, "en attente"),
      },
    ]);
  };

  const daysInMonth = (date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const generateCalendar = (): CalendarDayType[] => {
    const days: CalendarDayType[] = [];
    const totalDays = daysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const prevMonthDays = daysInMonth(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
    );

    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
      const day = prevMonthDays - i;
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - 1,
        day
      );
      days.push({
        day,
        isCurrentMonth: false,
        hasEvent: false,
        date: date.toISOString().split("T")[0],
      });
    }

    // Current month days
    for (let i = 1; i <= totalDays; i++) {
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        i
      );
      const dateStr = date.toISOString().split("T")[0];
      const hasEvent = tasks.some(
        (task) =>
          task.date_event?.startsWith(dateStr) ||
          task.debut?.startsWith(dateStr) ||
          task.fin?.startsWith(dateStr)
      );

      days.push({
        day: i,
        isCurrentMonth: true,
        hasEvent,
        date: dateStr,
      });
    }

    return days;
  };

  const calendarDays = generateCalendar();
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const changeMonth = (direction: number) => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1)
    );
  };

  const getTasksForSelectedDate = () => {
    const selectedDateStr = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      selectedDate
    )
      .toISOString()
      .split("T")[0];

    const tasksForDay = tasks.filter((task) => {
      const taskDate =
        task.date_event?.split("T")[0] ||
        task.debut?.split("T")[0] ||
        task.fin?.split("T")[0];
      return taskDate === selectedDateStr;
    });

    // Add automatic lunch break
    const lunchBreak = {
      id: -1,
      task_id: -1,
      titre: "Lunch Break",
      date_event: selectedDateStr,
      type: "break",
      statut: "break",
      debut: "12:00",
      fin: "13:00",
    };

    // Insert lunch break between tasks
    const allEvents = [...tasksForDay];
    const lunchIndex = allEvents.findIndex((task) => {
      const hour = parseInt(task.debut?.split(":")[0] || "0");
      return hour >= 12;
    });

    if (lunchIndex !== -1) {
      allEvents.splice(lunchIndex, 0, lunchBreak);
    } else {
      allEvents.push(lunchBreak);
    }

    return allEvents;
  };

  const getStatusColor = (statut: string) => {
    switch (statut?.toLowerCase()) {
      case "terminé":
        return colors.green;
      case "en cours":
        return "#fb923c";
      case "en attente":
        return colors.primary;
      case "break":
        return "#a855f7";
      default:
        return colors.neutral600;
    }
  };

  const getStatusIcon = (statut: string) => {
    switch (statut?.toLowerCase()) {
      case "terminé":
        return (
          <CheckCircle size={scale(20)} weight="fill" color={colors.green} />
        );
      case "en cours":
        return <Clock size={scale(20)} weight="fill" color="#fb923c" />;
      case "break":
        return <Coffee size={scale(20)} weight="fill" color="#a855f7" />;
      default:
        return <XCircle size={scale(20)} color={colors.neutral600} />;
    }
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) return "";
    const [hours, minutes] = timeStr.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const eventsForDay = getTasksForSelectedDate();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Schedule</Text>
          <View style={styles.headerSubtitle}>
            <Text style={styles.welcomeText}>Welcome, {user?.nom}</Text>
          </View>
        </View>

        {/* Calendar */}
        <View style={styles.calendarContainer}>
          {/* Month Navigation */}
          <View style={styles.monthNav}>
            <TouchableOpacity
              onPress={() => changeMonth(-1)}
              style={styles.iconButton}
            >
              <CaretLeft size={scale(20)} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.monthText}>
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </Text>
            <TouchableOpacity
              onPress={() => changeMonth(1)}
              style={styles.iconButton}
            >
              <CaretRight size={scale(20)} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Week Days */}
          <View style={styles.weekDaysContainer}>
            {weekDays.map((day, idx) => (
              <View key={idx} style={styles.weekDay}>
                <Text style={styles.weekDayText}>{day}</Text>
              </View>
            ))}
          </View>

          {/* Calendar Grid */}
          <View style={styles.calendarGrid}>
            {calendarDays.map((dateObj, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() =>
                  dateObj.isCurrentMonth && setSelectedDate(dateObj.day)
                }
                style={[
                  styles.calendarDay,
                  selectedDate === dateObj.day &&
                    dateObj.isCurrentMonth &&
                    styles.selectedDay,
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    !dateObj.isCurrentMonth && styles.otherMonthDay,
                    selectedDate === dateObj.day &&
                      dateObj.isCurrentMonth &&
                      styles.selectedDayText,
                  ]}
                >
                  {dateObj.day}
                </Text>
                {dateObj.hasEvent && <View style={styles.eventDot} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Events List */}
        <View style={styles.eventsContainer}>
          <Text style={styles.sectionTitle}>
            Tasks for {monthNames[currentDate.getMonth()]} {selectedDate}
          </Text>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>Loading tasks...</Text>
            </View>
          ) : eventsForDay.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No tasks for this day</Text>
            </View>
          ) : (
            eventsForDay.map((event, index) => (
              <View key={event.id} style={styles.eventRow}>
                {/* Time and Status with Timeline */}
                <View style={styles.timeContainer}>
                  <View style={styles.timelineWrapper}>
                    {index < eventsForDay.length - 1 && (
                      <View style={styles.timelineLine} />
                    )}
                    <View style={styles.statusIconContainer}>
                      {getStatusIcon(event.statut)}
                    </View>
                  </View>
                  <Text style={styles.timeText}>{formatTime(event.debut)}</Text>
                </View>

                {/* Event Card */}
                <TouchableOpacity
                  style={[
                    styles.eventCard,
                    { backgroundColor: getStatusColor(event.statut) },
                  ]}
                  onPress={() =>
                    event.type !== "break" &&
                    handleTaskStatusChange(event.task_id, event.statut)
                  }
                  disabled={event.type === "break"}
                  activeOpacity={event.type === "break" ? 1 : 0.7}
                >
                  <View style={styles.eventHeader}>
                    <Text style={styles.eventTitle}>{event.titre}</Text>
                    {event.type !== "break" && (
                      <View style={styles.statusBadge}>
                        <Text style={styles.statusBadgeText}>
                          {event.statut?.toLowerCase() === "terminé"
                            ? "✓ Validé"
                            : event.statut}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.eventSubtitle}>
                    {event.type === "break"
                      ? "🍽️ Time to relax and recharge"
                      : `${formatTime(event.debut)} - ${formatTime(event.fin)}`}
                  </Text>
                  {event.type !== "break" && (
                    <Text style={styles.eventHint}>Tap to update status</Text>
                  )}
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <BottomNavigation />

      {/* Custom Alert */}
      <CustomAlert
        visible={alertVisible}
        title={
          alertType === "success"
            ? "Success"
            : alertType === "error"
            ? "Error"
            : "Information"
        }
        message={alertMessage}
        onClose={() => setAlertVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral900,
  },
  header: {
    paddingHorizontal: spacingX._20,
    paddingTop: spacingY._40,
    paddingBottom: spacingY._20,
  },
  headerTitle: {
    fontSize: scale(28),
    fontWeight: "700",
    color: colors.text,
    marginBottom: scale(4),
  },
  headerSubtitle: {
    flexDirection: "row",
    alignItems: "center",
  },
  welcomeText: {
    fontSize: scale(14),
    color: colors.neutral400,
  },
  iconButton: {
    padding: scale(8),
    borderRadius: radius._10,
  },
  calendarContainer: {
    backgroundColor: colors.neutral800,
    borderRadius: radius._30,
    padding: spacingX._20,
    marginBottom: spacingY._20,
    marginHorizontal: spacingX._20,
    borderWidth: 1,
    borderColor: colors.neutral700,
  },
  monthNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacingY._20,
  },
  monthText: {
    fontSize: scale(18),
    fontWeight: "600",
    color: colors.primary,
  },
  weekDaysContainer: {
    flexDirection: "row",
    marginBottom: spacingY._15,
  },
  weekDay: {
    flex: 1,
    alignItems: "center",
  },
  weekDayText: {
    fontSize: scale(12),
    color: colors.neutral400,
    fontWeight: "500",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  calendarDay: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: radius._10,
    marginVertical: scale(2),
  },
  selectedDay: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontSize: scale(14),
    color: colors.text,
  },
  otherMonthDay: {
    color: colors.neutral600,
  },
  selectedDayText: {
    color: colors.white,
    fontWeight: "600",
  },
  eventDot: {
    position: "absolute",
    bottom: scale(4),
    width: scale(4),
    height: scale(4),
    borderRadius: scale(2),
    backgroundColor: colors.green,
  },
  eventsContainer: {
    paddingBottom: spacingY._10,
    paddingHorizontal: spacingX._20,
  },
  sectionTitle: {
    fontSize: scale(18),
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacingY._15,
  },
  loadingContainer: {
    alignItems: "center",
    paddingVertical: spacingY._40,
  },
  loadingText: {
    color: colors.neutral400,
    marginTop: spacingY._10,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: spacingY._40,
  },
  emptyText: {
    color: colors.neutral400,
    fontSize: scale(14),
  },
  eventRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingX._15,
    marginBottom: spacingY._12,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingX._7,
    minWidth: scale(90),
  },
  timelineWrapper: {
    position: "relative",
    width: scale(20),
    height: scale(20),
    justifyContent: "center",
    alignItems: "center",
  },
  timelineLine: {
    position: "absolute",
    left: scale(9.5),
    top: scale(20),
    width: scale(1.5),
    height: scale(60),
    backgroundColor: colors.neutral600,
    opacity: 0.4,
    zIndex: -1,
  },
  statusIconContainer: {
    width: scale(20),
    height: scale(20),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.neutral900,
    zIndex: 1,
  },
  timeText: {
    fontSize: scale(11),
    color: colors.neutral400,
  },
  eventCard: {
    flex: 1,
    borderRadius: radius._20,
    padding: spacingX._15,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  eventHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: scale(4),
  },
  eventTitle: {
    fontSize: scale(14),
    fontWeight: "600",
    color: colors.white,
    flex: 1,
  },
  statusBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: radius._10,
  },
  statusBadgeText: {
    fontSize: scale(9),
    color: colors.white,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  eventSubtitle: {
    fontSize: scale(11),
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: scale(4),
  },
  eventHint: {
    fontSize: scale(9),
    color: "rgba(255, 255, 255, 0.6)",
    fontStyle: "italic",
  },
});

export default Calendar;
