import { useAppDispatch, useAppSelector } from "@/hooks/use-app-selector";
import {
  saveTaskToLocal,
  updateLocalTaskSyncStatus,
} from "@/services/local-database";
import { addTaskToFirestore } from "@/services/sync-services";
import {
  addTask,
  updateTask,
  updateTaskSyncStatus,
} from "@/slices/tasks/tasks-slice";
import type { Task } from "@/types";
import { normalizeCompleted } from "@/utils/task-helper";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Crypto from "expo-crypto";
import * as Notifications from "expo-notifications";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const TaskDetailScreen: React.FC = () => {
  const { mode, task } = useLocalSearchParams();
  const taskParsed: Task | null = task ? JSON.parse(task as string) : null;
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { isOffline } = useAppSelector((state) => state.tasks);

  const [title, setTitle] = useState(taskParsed?.title || "");
  const [description, setDescription] = useState(taskParsed?.description || "");
  const [completed, setCompleted] = useState(taskParsed?.completed || false);
  const [hasReminder, setHasReminder] = useState(!!taskParsed?.reminderDate);
  // const [reminderDate, setReminderDate] = useState(
  //   taskParsed?.reminderDate || Date.now(),
  // );
  // Default reminder = 1 hour from now, zeroed out seconds
  const getDefaultReminderDate = () => {
    const d = new Date();
    d.setHours(d.getHours() + 1);
    d.setSeconds(0);
    d.setMilliseconds(0);
    return d.getTime();
  };

  const [reminderDate, setReminderDate] = useState(
    taskParsed?.reminderDate || getDefaultReminderDate(),
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loader, setLoader] = useState(false);

  const navigation = useNavigation();
  const headerTitle = mode === "add" ? "Add Task" : "Edit Task";

  useEffect(() => {
    navigation.setOptions({ title: headerTitle });
  }, [navigation, headerTitle]);

  // ── Permissions ───────────────────────────────────────────────────
  const requestNotificationPermission = async (): Promise<boolean> => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Denied",
        "Enable notifications in settings to use reminders.",
      );
      return false;
    }
    return true;
  };

  const handleReminderToggle = async (val: boolean) => {
    if (val) {
      const granted = await requestNotificationPermission();
      if (!granted) return;
    }
    setHasReminder(val);
  };

  // ── Save ──────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a task title");
      return;
    }

    if (!user) return;

    // Guard: reminder must be in the future
    if (hasReminder && reminderDate <= Date.now()) {
      Alert.alert(
        "Invalid Reminder",
        "Please select a future date and time for the reminder.",
      );
      return;
    }

    setLoader(true);

    try {
      // Cancel existing notification if editing a task that had one
      if (mode === "edit" && taskParsed?.notificationId) {
        await Notifications.cancelScheduledNotificationAsync(
          taskParsed.notificationId,
        );
      }

      // Schedule new notification
      let notificationId: string | undefined;
      if (hasReminder && reminderDate > Date.now()) {
        const triggerDate = new Date(reminderDate);
        triggerDate.setSeconds(0);
        triggerDate.setMilliseconds(0);

        notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: "Task Reminder",
            body: `Don't forget: ${title.trim()}`,
            sound: true,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: triggerDate, // ← clean date, no stray seconds
            channelId: "default",
          },
        });
      }

      const now = Date.now();
      const newTask: Task = {
        id: mode === "add" ? Crypto.randomUUID() : taskParsed!.id,
        title: title.trim(),
        description: description.trim() || undefined,
        completed,
        reminderDate: hasReminder ? reminderDate : undefined,
        notificationId: hasReminder ? notificationId : undefined,
        createdAt: mode === "add" ? now : taskParsed!.createdAt,
        updatedAt: now,
        syncStatus: "pending",
        userId: user.uid,
      };

      // Save locally
      saveTaskToLocal(newTask);

      // Update Redux
      if (mode === "add") {
        dispatch(addTask(newTask));
      } else {
        dispatch(updateTask(newTask));
      }

      // Sync to Firestore if online
      if (!isOffline) {
        await addTaskToFirestore(user.uid, newTask);
        updateLocalTaskSyncStatus(newTask.id, "synced");
        dispatch(
          updateTaskSyncStatus({ taskId: newTask.id, syncStatus: "synced" }),
        );
      }

      router.back();
    } catch (error) {
      Alert.alert("Error", "Something went wrong while saving the task.");
      console.error(error);
    } finally {
      setLoader(false);
    }
  };

  const onDateChange = (_: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (!selectedDate) return;

    setReminderDate((prev) => {
      const current = new Date(prev);
      current.setFullYear(selectedDate.getFullYear());
      current.setMonth(selectedDate.getMonth());
      current.setDate(selectedDate.getDate());
      return current.getTime();
    });
  };

  const onTimeChange = (_: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (!selectedTime) return;

    setReminderDate((prev) => {
      const current = new Date(prev);
      current.setHours(selectedTime.getHours());
      current.setMinutes(selectedTime.getMinutes());
      current.setSeconds(0); // ← zero out seconds
      current.setMilliseconds(0); // ← zero out milliseconds
      return current.getTime();
    });
  };

  // ── UI ────────────────────────────────────────────────────────────
  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.form}>
        {/* Title */}
        <Text style={styles.label}>Title *</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Enter task title"
          placeholderTextColor="#999"
        />

        {/* Description */}
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Enter task description (optional)"
          placeholderTextColor="#999"
          multiline
          numberOfLines={4}
        />

        {/* Mark as Complete */}
        <View style={styles.switchContainer}>
          <Text style={styles.label}>Mark as Complete</Text>
          <Switch
            value={normalizeCompleted(completed)}
            onValueChange={setCompleted}
            trackColor={{ false: "#767577", true: "#6200ee" }}
            thumbColor={completed ? "#fff" : "#f4f3f4"}
          />
        </View>

        {/* Set Reminder */}
        <View style={styles.switchContainer}>
          <Text style={styles.label}>Set Reminder</Text>
          <Switch
            value={hasReminder}
            onValueChange={handleReminderToggle}
            trackColor={{ false: "#767577", true: "#6200ee" }}
            thumbColor={hasReminder ? "#fff" : "#f4f3f4"}
          />
        </View>

        {/* Reminder date/time pickers */}
        {hasReminder && (
          <>
            <Text style={styles.reminderHint}>
              Reminder set for:{" "}
              <Text style={styles.reminderHintBold}>
                {new Date(reminderDate).toLocaleString()}
              </Text>
            </Text>

            <View style={styles.reminderContainer}>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Ionicons name="calendar-outline" size={20} color="#6200ee" />
                <Text style={styles.dateButtonText}>
                  {new Date(reminderDate).toLocaleDateString()}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowTimePicker(true)}
              >
                <Ionicons name="time-outline" size={20} color="#6200ee" />
                <Text style={styles.dateButtonText}>
                  {new Date(reminderDate).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Past-time warning */}
            {reminderDate <= Date.now() && (
              <View style={styles.warningBox}>
                <Ionicons name="warning-outline" size={16} color="#b45309" />
                <Text style={styles.warningText}>
                  Selected time is in the past. Please pick a future time.
                </Text>
              </View>
            )}
          </>
        )}

        {showDatePicker && (
          <DateTimePicker
            value={new Date(reminderDate)}
            mode="date"
            minimumDate={new Date()}
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={onDateChange}
          />
        )}

        {showTimePicker && (
          <DateTimePicker
            value={new Date(reminderDate)}
            mode="time"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={onTimeChange}
          />
        )}

        {/* Save */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            (loader || (hasReminder && reminderDate <= Date.now())) &&
              styles.saveButtonDisabled,
          ]}
          onPress={handleSave}
          disabled={loader || (hasReminder && reminderDate <= Date.now())}
        >
          <Text style={styles.saveButtonText}>
            {loader ? "Saving..." : "Save Task"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    paddingTop: 20,
  },
  form: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  reminderHint: {
    fontSize: 13,
    color: "#666",
    marginBottom: 10,
  },
  reminderHintBold: {
    fontWeight: "600",
    color: "#6200ee",
  },
  reminderContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    flex: 0.48,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  dateButtonText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#333",
  },
  warningBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fef3c7",
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: "#fcd34d",
  },
  warningText: {
    fontSize: 13,
    color: "#b45309",
    flex: 1,
  },
  saveButton: {
    backgroundColor: "#6200ee",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 20,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});

export default TaskDetailScreen;
