import { doc, getDoc, setDoc } from "firebase/firestore";
import React, { useState } from "react";
import { Button, ScrollView, StyleSheet, Text, View } from "react-native";
import { auth, db } from "../config/firebase";

const FirestorePermissionsTest: React.FC = () => {
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const addLog = (message: string, isError: boolean = false) => {
    setLogs((prev) => [`${isError ? "❌" : "✅"} ${message}`, ...prev]);
    console.log(message);
  };

  const testFirestoreConnection = async () => {
    setLoading(true);
    const user = auth.currentUser;

    if (!user) {
      addLog("No user logged in. Please sign in first.", true);
      setLoading(false);
      return;
    }

    addLog(`Testing with user: ${user.uid}`);

    // Test 1: Write a test document
    try {
      const testDocRef = doc(db, `users/${user.uid}/test/test-permissions`);
      await setDoc(testDocRef, {
        test: true,
        timestamp: Date.now(),
        message: "Testing permissions",
      });
      addLog("Successfully wrote to Firestore");
    } catch (error: any) {
      addLog(`Write failed: ${error.message}`, true);
    }

    // Test 2: Read a document
    try {
      const testDocRef = doc(db, `users/${user.uid}/test/test-permissions`);
      const docSnap = await getDoc(testDocRef);
      if (docSnap.exists()) {
        addLog("Successfully read from Firestore");
      } else {
        addLog("Document not found (but read permission works)", true);
      }
    } catch (error: any) {
      addLog(`Read failed: ${error.message}`, true);
    }

    // Test 3: Create tasks collection
    try {
      const taskRef = doc(db, `users/${user.uid}/tasks/test-task`);
      await setDoc(taskRef, {
        title: "Test Task",
        description: "Testing permissions",
        completed: false,
        createdAt: Date.now(),
        userId: user.uid,
      });
      addLog("Successfully created task in tasks collection");
    } catch (error: any) {
      addLog(`Task creation failed: ${error.message}`, true);
    }

    setLoading(false);
  };

  const checkUserAuth = () => {
    const user = auth.currentUser;
    if (user) {
      addLog(`User is authenticated: ${user.uid}`);
      addLog(`User email: ${user.email}`);
    } else {
      addLog("No user is authenticated", true);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Firestore Permissions Test</Text>

      <View style={styles.buttonContainer}>
        <Button
          title="Check Authentication"
          onPress={checkUserAuth}
          disabled={loading}
        />
        <View style={styles.spacer} />
        <Button
          title="Test Firestore Permissions"
          onPress={testFirestoreConnection}
          disabled={loading}
          color="#6200ee"
        />
      </View>

      <View style={styles.logsContainer}>
        <Text style={styles.logsTitle}>Test Results:</Text>
        {logs.map((log, index) => (
          <Text key={index} style={styles.logText}>
            {log}
          </Text>
        ))}
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>📝 Instructions:</Text>
        <Text style={styles.infoText}>
          1. Make sure you're logged in{"\n"}
          2. Check Firebase Console → Firestore → Rules{"\n"}
          3. Update rules to the ones provided above{"\n"}
          4. Click "Test Firestore Permissions"
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  buttonContainer: {
    marginBottom: 20,
  },
  spacer: {
    height: 10,
  },
  logsContainer: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    maxHeight: 400,
  },
  logsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  logText: {
    fontSize: 12,
    fontFamily: "monospace",
    color: "#333",
    marginBottom: 5,
  },
  infoBox: {
    backgroundColor: "#e3f2fd",
    padding: 15,
    borderRadius: 8,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1976d2",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: "#1976d2",
    lineHeight: 20,
  },
});

export default FirestorePermissionsTest;
