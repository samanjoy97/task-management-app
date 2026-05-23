export interface User {
  uid: string;
  email: string | null;
  password?: string | null;
  displayName?: string | null;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  reminderDate?: number;
  notificationId?: string;
  createdAt: number;
  updatedAt: number;
  syncStatus: "pending" | "synced" | "failed";
  userId: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

export interface TasksState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  isOffline: boolean;
  syncInProgress: boolean;
}

export interface ThemeState {
  mode: "light" | "dark";
}

export type RootStackParamList = {
  Login: undefined;
  SignUp: undefined;
  Main: undefined;
  TaskDetail: { mode: "add" | "edit"; task?: Task };
};

export type MainTabParamList = {
  Tasks: undefined;
  Profile: undefined;
};
