import type { Task } from "@/types";
import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("tasks.db");

export const initDatabase = () => {
  try {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        completed INTEGER DEFAULT 0,
        reminderDate INTEGER,
        notificationId TEXT,
        createdAt INTEGER,
        updatedAt INTEGER,
        syncStatus TEXT DEFAULT 'pending',
        userId TEXT NOT NULL
      );
    `);

    // Migration for existing installs that don't have notificationId column yet
    try {
      db.execSync(`ALTER TABLE tasks ADD COLUMN notificationId TEXT;`);
      console.log("✅ Migrated: added notificationId column");
    } catch (_) {
      // Column already exists — safe to ignore
    }

    console.log("✅ Database initialized");
  } catch (error) {
    console.error("❌ Database init error:", error);
  }
};

// ── Helper: normalize raw SQLite row → Task ───────────────────────────
const normalizeTask = (row: any): Task => ({
  id: row.id,
  title: row.title,
  description: row.description ?? undefined,
  completed: row.completed === 1,
  reminderDate: row.reminderDate ?? undefined,
  notificationId: row.notificationId ?? undefined,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
  syncStatus: row.syncStatus,
  userId: row.userId,
});

export const saveTaskToLocal = (task: Task): Task => {
  try {
    db.runSync(
      `INSERT OR REPLACE INTO tasks 
        (id, title, description, completed, reminderDate, notificationId, createdAt, updatedAt, syncStatus, userId)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        task.id,
        task.title,
        task.description || null,
        task.completed ? 1 : 0,
        task.reminderDate || null,
        task.notificationId || null,
        task.createdAt,
        task.updatedAt,
        task.syncStatus,
        task.userId,
      ],
    );
    return task;
  } catch (error) {
    console.error("❌ Save task error:", error);
    throw error;
  }
};

export const getAllLocalTasks = (userId: string): Task[] => {
  try {
    const result = db.getAllSync(
      "SELECT * FROM tasks WHERE userId = ? ORDER BY createdAt DESC;",
      [userId],
    );
    return (result as any[]).map(normalizeTask);
  } catch (error) {
    console.error("❌ Get tasks error:", error);
    return [];
  }
};

export const deleteLocalTask = (taskId: string): void => {
  try {
    db.runSync("DELETE FROM tasks WHERE id = ?;", [taskId]);
  } catch (error) {
    console.error("❌ Delete task error:", error);
    throw error;
  }
};

export const clearTasksTable = (): void => {
  try {
    db.runSync("DELETE FROM tasks;");
    console.log("✅ All tasks deleted");
  } catch (error) {
    console.error("❌ Clear tasks table error:", error);
    throw error;
  }
};

export const updateLocalTaskSyncStatus = (
  taskId: string,
  status: Task["syncStatus"],
): void => {
  try {
    db.runSync("UPDATE tasks SET syncStatus = ? WHERE id = ?;", [
      status,
      taskId,
    ]);
  } catch (error) {
    console.error("❌ Update sync status error:", error);
  }
};

export const getPendingSyncTasks = (): Task[] => {
  try {
    const result = db.getAllSync(
      `SELECT * FROM tasks WHERE syncStatus = 'pending';`,
    );
    return (result as any[]).map(normalizeTask);
  } catch (error) {
    console.error("❌ Get pending tasks error:", error);
    return [];
  }
};
