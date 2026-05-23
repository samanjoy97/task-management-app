import { auth, db } from "@/config/firebase";
import type { User } from "@/types";
import {
  createUserWithEmailAndPassword,
  User as FirebaseUser,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

export interface AuthResponse {
  user: User | null;
  error: string | null;
}

export const signUp = async (
  email: string,
  password: string,
  displayName?: string,
): Promise<AuthResponse> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );

    // Update profile with display name
    if (displayName && userCredential.user) {
      await updateProfile(userCredential.user, { displayName });
    }

    // Create user document in Firestore
    const userRef = doc(db, "users", userCredential.user.uid);
    await setDoc(userRef, {
      email: userCredential.user.email,
      displayName: displayName || email.split("@")[0],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    const user: User = {
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      displayName: displayName || userCredential.user.displayName,
    };

    return { user, error: null };
  } catch (error: any) {
    let message = "Signup failed";
    if (error.code === "auth/email-already-in-use")
      message = "Email already in use";
    if (error.code === "auth/weak-password")
      message = "Password should be at least 6 characters";
    if (error.code === "auth/invalid-email") message = "Invalid email address";
    return { user: null, error: message };
  }
};

export const signIn = async (
  email: string,
  password: string,
): Promise<AuthResponse> => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );

    // Get user data from Firestore
    const userRef = doc(db, "users", userCredential.user.uid);
    const userDoc = await getDoc(userRef);
    const userData = userDoc.data();

    console.log(userCredential);

    const user: User = {
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      password: password,
      displayName: userCredential.user.displayName || userData?.displayName,
    };

    console.log("User");
    console.log(user);

    return { user, error: null };
  } catch (error: any) {
    let message = "Login failed";
    if (error.code === "auth/user-not-found") message = "User not found";
    if (error.code === "auth/wrong-password") message = "Wrong password";
    if (error.code === "auth/invalid-email") message = "Invalid email";
    if (error.code === "auth/too-many-requests")
      message = "Too many failed attempts. Try again later";
    return { user: null, error: message };
  }
};

export const resetPassword = async (
  email: string,
): Promise<{ success: boolean; error: string | null }> => {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true, error: null };
  } catch (error: any) {
    let message = "Password reset failed";
    if (error.code === "auth/user-not-found") message = "User not found";
    if (error.code === "auth/invalid-email") message = "Invalid email";
    return { success: false, error: message };
  }
};

export const signOutUser = async (): Promise<{
  success: boolean;
  error: string | null;
}> => {
  try {
    await signOut(auth);
    return { success: true, error: null };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const subscribeToAuthChanges = (
  callback: (user: User | null) => void,
) => {
  return onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
    if (firebaseUser) {
      const user: User = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
      };
      callback(user);
    } else {
      callback(null);
    }
  });
};
