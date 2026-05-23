import { useAppDispatch, useAppSelector } from "@/hooks/use-app-selector";
import {
  deleteLocalTask,
  getAllLocalTasks,
  initDatabase,
  saveTaskToLocal,
} from "@/services/local-database";
import {
  deleteTaskFromFirestore,
  syncTasksWithFirestore,
} from "@/services/sync-services";
import {
  deleteTask,
  setLoading,
  setOfflineStatus,
  setSyncInProgress,
  setTasks,
  updateTask,
} from "@/slices/tasks/tasks-slice";
import type { Task } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import NetInfo from "@react-native-community/netinfo";
import { RelativePathString, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ListRenderItem,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const TaskListScreen = () => {
  const dispatch = useAppDispatch();
  const { tasks, isLoading, isOffline, syncInProgress } = useAppSelector(
    (state) => state.tasks,
  );
  const { user } = useAppSelector((state) => state.auth);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    initDatabase();
    loadTasks();
    // clearTasksTable();

    const unsubscribe = NetInfo.addEventListener((state) => {
      dispatch(setOfflineStatus(!state.isConnected));
      if (state.isConnected) {
        performSync();
      }
    });

    return () => unsubscribe();
  }, []);

  const loadTasks = async () => {
    if (!user) return;

    dispatch(setLoading(true));
    const localTasks = await getAllLocalTasks(user.uid);
    console.log("localTasks");
    console.log(localTasks);
    dispatch(setTasks(localTasks));
    dispatch(setLoading(false));
  };

  const performSync = async () => {
    if (!user) return;

    dispatch(setSyncInProgress(true));
    const result = await syncTasksWithFirestore(user.uid);
    if (!result.pending && result.tasks) {
      dispatch(setTasks(result.tasks));
    }
    dispatch(setSyncInProgress(false));
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTasks();
    await performSync();
    setRefreshing(false);
  }, []);

  const handleAddTask = () => {
    // navigation.navigate("task-detail-screen", { mode: "add" });
    router.push({
      pathname: `/task-details/${null}` as RelativePathString,
      params: {
        mode: "add",
        // task: undefined,
      },
    });
  };

  const handleEditTask = (task: Task) => {
    // navigation.navigate("TaskDetail", { mode: "edit", task });
    router.push({
      pathname: `/task-details/${JSON.stringify(task)}` as RelativePathString,
      params: {
        mode: "edit",
        // task: JSON.stringify(task),
      },
    });
  };

  const handleToggleComplete = async (task: Task) => {
    if (!user) return;

    console.log("Before Completed");
    console.log(task);
    console.log(!task.completed);

    const updatedTask: Task = {
      ...task,
      completed: !task.completed,
      updatedAt: Date.now(),
      syncStatus: "pending",
    };

    console.log("updateTask");
    console.log(updateTask);

    saveTaskToLocal(updatedTask);
    dispatch(updateTask(updatedTask));

    if (!isOffline) {
      await performSync();
    }
  };

  const handleDeleteTask = (taskId: string) => {
    Alert.alert("Delete Task", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          if (!user) return;
          await deleteTaskFromFirestore(user.uid, taskId);
          deleteLocalTask(taskId);
          dispatch(deleteTask(taskId));
          // if (!isOffline) {
          //   await performSync();
          // }
        },
      },
    ]);
  };

  const renderTaskItem: ListRenderItem<Task> = ({ item }) => (
    <TouchableOpacity
      style={styles.taskCard}
      onPress={() => handleEditTask(item)}
      activeOpacity={0.7}
    >
      <TouchableOpacity
        style={styles.checkbox}
        onPress={() => handleToggleComplete(item)}
      >
        <Ionicons
          name={item.completed ? "checkbox" : "square-outline"}
          size={24}
          color={item.completed ? "#4caf50" : "#666"}
        />
      </TouchableOpacity>

      <View style={styles.taskContent}>
        <Text
          style={[styles.taskTitle, item.completed && styles.completedText]}
        >
          {item.title}
        </Text>
        {item.description ? (
          <Text style={styles.taskDescription} numberOfLines={2}>
            {item.description}
          </Text>
        ) : null}
        {item.syncStatus === "pending" && (
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingText}>Syncing...</Text>
          </View>
        )}
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteTask(item.id)}
      >
        <Ionicons name="trash-outline" size={22} color="#b00020" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (isLoading && tasks.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6200ee" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline-outline" size={16} color="#fff" />
          <Text style={styles.offlineText}>
            You are offline. Changes will sync when online.
          </Text>
        </View>
      )}

      {/* <FirestorePermissionsTest /> */}

      {syncInProgress && (
        <View style={styles.syncBanner}>
          <ActivityIndicator size="small" color="#fff" />
          <Text style={styles.syncText}>Syncing...</Text>
        </View>
      )}

      <FlatList
        data={tasks}
        renderItem={renderTaskItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            {/* <Icon name="clipboard-outline" size={64} color="#ccc" /> */}
            <Text style={styles.emptyText}>No tasks yet</Text>
            <Text style={styles.emptySubtext}>
              Tap the + button to add a task
            </Text>
          </View>
        }
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={true}
      />

      <TouchableOpacity style={styles.fab} onPress={handleAddTask}>
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  taskCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  checkbox: {
    marginRight: 12,
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#000",
  },
  completedText: {
    textDecorationLine: "line-through",
    color: "#999",
  },
  taskDescription: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  deleteButton: {
    padding: 8,
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    backgroundColor: "#6200ee",
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  offlineBanner: {
    backgroundColor: "#ff9800",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
  offlineText: {
    color: "#fff",
    marginLeft: 8,
    fontSize: 12,
  },
  syncBanner: {
    backgroundColor: "#4caf50",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
  syncText: {
    color: "#fff",
    marginLeft: 8,
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "500",
    color: "#999",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#ccc",
    marginTop: 8,
  },
  pendingBadge: {
    backgroundColor: "#ff9800",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  pendingText: {
    color: "#fff",
    fontSize: 10,
  },
});

export default TaskListScreen;
