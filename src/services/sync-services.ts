import { auth, db } from "@/config/firebase";
import type { Task } from "@/types";
import NetInfo from "@react-native-community/netinfo";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  getPendingSyncTasks,
  saveTaskToLocal,
  updateLocalTaskSyncStatus,
} from "./local-database";

// ── Auth restoration ──────────────────────────────────────────────────
const waitForAuthRestoration = async (maxWaitMs = 5000): Promise<boolean> => {
  return new Promise((resolve) => {
    if (auth.currentUser) {
      console.log("✅ Auth already restored:", auth.currentUser.uid);
      resolve(true);
      return;
    }

    console.log("⏳ Waiting for auth restoration...");

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        console.log("✅ Auth restored:", user.uid);
        unsubscribe();
        resolve(true);
      }
    });

    setTimeout(() => {
      console.warn("⚠️ Auth restoration timeout");
      unsubscribe();
      resolve(false);
    }, maxWaitMs);
  });
};

// ── Shared helpers ────────────────────────────────────────────────────

// Task → Firestore payload
const toFirestorePayload = (task: Task, userId: string) => ({
  title: task.title,
  description: task.description || "",
  completed: task.completed,
  reminderDate: task.reminderDate ?? null,
  notificationId: task.notificationId ?? null,
  createdAt: task.createdAt,
  updatedAt: task.updatedAt,
  userId,
});

// Firestore doc snapshot → Task
const fromFirestoreDoc = (docSnapshot: any, userId: string): Task => {
  const data = docSnapshot.data();
  return {
    id: docSnapshot.id,
    title: data.title,
    description: data.description || undefined,
    completed: data.completed,
    reminderDate: data.reminderDate ?? undefined,
    notificationId: data.notificationId ?? undefined,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    syncStatus: "synced",
    userId,
  };
};

// ── Sync all pending tasks ────────────────────────────────────────────
export const syncTasksWithFirestore = async (
  userId: string,
): Promise<{ synced: number; tasks?: Task[]; pending: boolean }> => {
  const netInfo = await NetInfo.fetch();

  if (!netInfo.isConnected) {
    console.log("📱 Offline: Skipping sync");
    return { synced: 0, pending: true };
  }

  if (!userId) {
    console.error("❌ No user ID provided for sync");
    return { synced: 0, pending: false };
  }

  try {
    const authRestored = await waitForAuthRestoration();

    if (!authRestored || !auth.currentUser) {
      console.error("❌ Auth not restored, cannot sync");
      return { synced: 0, pending: true };
    }

    if (auth.currentUser.uid !== userId) {
      console.error(
        `❌ User mismatch: Expected ${userId}, got ${auth.currentUser.uid}`,
      );
      return { synced: 0, pending: true };
    }

    // Upload pending tasks
    const pendingTasks = await getPendingSyncTasks();
    console.log(`📤 Uploading ${pendingTasks.length} pending tasks`);

    for (const task of pendingTasks) {
      try {
        const taskRef = doc(db, `users/${userId}/tasks`, task.id);
        await setDoc(taskRef, {
          ...toFirestorePayload(task, userId),
          updatedAt: Date.now(),
        });
        await updateLocalTaskSyncStatus(task.id, "synced");
        console.log(`✅ Synced task: ${task.id}`);
      } catch (error) {
        console.error(`❌ Failed to sync task ${task.id}:`, error);
        await updateLocalTaskSyncStatus(task.id, "failed");
      }
    }

    // Download latest tasks from Firestore
    const tasksQuery = query(collection(db, `users/${userId}/tasks`));
    const querySnapshot = await getDocs(tasksQuery);
    const firestoreTasks: Task[] = [];

    for (const docSnapshot of querySnapshot.docs) {
      const task = fromFirestoreDoc(docSnapshot, userId);
      firestoreTasks.push(task);

      try {
        await saveTaskToLocal(task);
      } catch (error) {
        console.error(`❌ Failed to save task ${task.id} locally:`, error);
      }
    }

    console.log(
      `✅ Sync complete: ${pendingTasks.length} uploaded, ${firestoreTasks.length} downloaded`,
    );
    return {
      synced: pendingTasks.length,
      tasks: firestoreTasks,
      pending: false,
    };
  } catch (error) {
    console.error("❌ Sync error:", error);
    return { synced: 0, pending: true };
  }
};

// ── Add task ──────────────────────────────────────────────────────────
export const addTaskToFirestore = async (
  userId: string,
  task: Task,
): Promise<boolean> => {
  const netInfo = await NetInfo.fetch();

  if (!netInfo.isConnected) {
    console.log("📱 Offline: Task saved locally only");
    return false;
  }

  if (!userId) {
    console.error("❌ No user ID provided");
    return false;
  }

  try {
    const taskRef = doc(db, `users/${userId}/tasks`, task.id);
    await setDoc(taskRef, toFirestorePayload(task, userId));
    updateLocalTaskSyncStatus(task.id, "synced");
    console.log(`✅ Task added to Firestore: ${task.id}`);
    return true;
  } catch (error) {
    console.error("❌ Add to Firestore error:", error);
    return false;
  }
};

// ── Update task ───────────────────────────────────────────────────────
export const updateTaskInFirestore = async (
  userId: string,
  taskId: string,
  updates: Partial<Task>,
): Promise<boolean> => {
  const netInfo = await NetInfo.fetch();

  if (!netInfo.isConnected) {
    console.log("📱 Offline: Update saved locally only");
    return false;
  }

  try {
    const taskRef = doc(db, `users/${userId}/tasks`, taskId);
    await updateDoc(taskRef, {
      ...updates,
      updatedAt: Date.now(),
    });
    console.log(`✅ Task updated in Firestore: ${taskId}`);
    return true;
  } catch (error) {
    console.error("❌ Update Firestore error:", error);
    return false;
  }
};

// ── Delete task ───────────────────────────────────────────────────────
export const deleteTaskFromFirestore = async (
  userId: string,
  taskId: string,
): Promise<boolean> => {
  const netInfo = await NetInfo.fetch();

  if (!netInfo.isConnected) {
    console.log("📱 Offline: Delete saved locally only");
    return false;
  }

  try {
    const taskRef = doc(db, `users/${userId}/tasks`, taskId);
    await deleteDoc(taskRef);
    console.log(`✅ Task deleted from Firestore: ${taskId}`);
    return true;
  } catch (error) {
    console.error("❌ Delete Firestore error:", error);
    return false;
  }
};
