import { createUserWithEmailAndPassword } from "firebase/auth";
import { addDoc, collection } from "firebase/firestore";
import React, { useState } from "react";
import { Alert, Button, StyleSheet, Text, View } from "react-native";
import { auth, db } from "../config/firebase";

const FirebaseTest: React.FC = () => {
  const [status, setStatus] = useState("Testing...");

  const testFirebase = async () => {
    try {
      // Test Auth
      setStatus("Testing Authentication...");
      const testEmail = `test${Date.now()}@example.com`;
      const testPassword = "Test123456";

      // Create test user
      const userCred = await createUserWithEmailAndPassword(
        auth,
        testEmail,
        testPassword,
      );
      console.log("✅ Authentication working!");
      setStatus("✅ Authentication working!");

      // Test Firestore
      setStatus("Testing Firestore...");
      const testCollection = collection(db, "test");
      await addDoc(testCollection, {
        test: true,
        timestamp: Date.now(),
        userId: userCred.user.uid,
      });
      setStatus("✅ Firestore working!");

      // Clean up
      Alert.alert("Success", "Firebase is configured correctly!");
    } catch (error: any) {
      console.error("Firebase test failed:", error);
      setStatus(`❌ Error: ${error.message}`);
      Alert.alert("Firebase Error", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Firebase Connection Test</Text>
      <Text style={styles.status}>{status}</Text>
      <Button title="Test Firebase" onPress={testFirebase} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
  },
  status: {
    fontSize: 14,
    color: "#666",
    marginBottom: 20,
    textAlign: "center",
  },
});

export default FirebaseTest;
