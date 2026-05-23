import authReducer from "@/slices/auth/auth-slice";
import tasksReducer from "@/slices/tasks/tasks-slice";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";
import themeReducer from "../shared/theme/theme-slice";
import type { AuthState, TasksState, ThemeState } from "../types";

export interface RootState {
  auth: AuthState;
  tasks: TasksState;
  theme: ThemeState;
}

const persistConfig = {
  key: "root",
  storage: AsyncStorage,
  whitelist: ["auth", "theme"],
};

const rootReducer = combineReducers({
  auth: authReducer,
  tasks: tasksReducer,
  theme: themeReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
export type AppDispatch = typeof store.dispatch;
