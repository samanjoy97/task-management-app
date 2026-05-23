// import type { Task, TasksState } from "@/types";
// import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// const initialState: TasksState = {
//   tasks: [],
//   isLoading: false,
//   error: null,
//   isOffline: false,
//   syncInProgress: false,
// };

// const tasksSlice = createSlice({
//   name: "tasks",
//   initialState,
//   reducers: {
//     setTasks: (state, action: PayloadAction<Task[]>) => {
//       state.tasks = action.payload;
//     },
//     addTask: (state, action: PayloadAction<Task>) => {
//       state.tasks.unshift(action.payload);
//     },
//     updateTask: (state, action: PayloadAction<Task>) => {
//       const index = state.tasks.findIndex(
//         (task) => task.id === action.payload.id,
//       );
//       if (index !== -1) {
//         state.tasks[index] = action.payload;
//       }
//     },
//     deleteTask: (state, action: PayloadAction<string>) => {
//       state.tasks = state.tasks.filter((task) => task.id !== action.payload);
//     },
//     setLoading: (state, action: PayloadAction<boolean>) => {
//       state.isLoading = action.payload;
//     },
//     setOfflineStatus: (state, action: PayloadAction<boolean>) => {
//       state.isOffline = action.payload;
//     },
//     setSyncInProgress: (state, action: PayloadAction<boolean>) => {
//       state.syncInProgress = action.payload;
//     },
//     setError: (state, action: PayloadAction<string | null>) => {
//       state.error = action.payload;
//     },
//   },
// });

// export const {
//   setTasks,
//   addTask,
//   updateTask,
//   deleteTask,
//   setLoading,
//   setOfflineStatus,
//   setSyncInProgress,
//   setError,
// } = tasksSlice.actions;
// export default tasksSlice.reducer;

import type { Task, TasksState } from "@/types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: TasksState = {
  tasks: [],
  isLoading: false,
  error: null,
  isOffline: false,
  syncInProgress: false,
};

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setTasks: (state, action: PayloadAction<Task[]>) => {
      state.tasks = action.payload;
    },
    addTask: (state, action: PayloadAction<Task>) => {
      state.tasks.unshift(action.payload);
    },
    updateTask: (state, action: PayloadAction<Task>) => {
      const index = state.tasks.findIndex(
        (task) => task.id === action.payload.id,
      );
      if (index !== -1) {
        state.tasks[index] = action.payload;
      }
    },
    deleteTask: (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter((task) => task.id !== action.payload);
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setOfflineStatus: (state, action: PayloadAction<boolean>) => {
      state.isOffline = action.payload;
    },
    setSyncInProgress: (state, action: PayloadAction<boolean>) => {
      state.syncInProgress = action.payload;
    },
    updateTaskSyncStatus: (
      state,
      action: PayloadAction<{
        taskId: string;
        syncStatus: "pending" | "synced" | "failed";
      }>,
    ) => {
      const { taskId, syncStatus } = action.payload;
      const task = state.tasks.find((task) => task.id === taskId);
      if (task) {
        task.syncStatus = syncStatus;
      }
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setTasks,
  addTask,
  updateTask,
  deleteTask,
  setLoading,
  setOfflineStatus,
  setSyncInProgress,
  updateTaskSyncStatus,
  setError,
  clearError,
} = tasksSlice.actions;
export default tasksSlice.reducer;
