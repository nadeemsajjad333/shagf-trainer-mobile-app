import * as TaskManager from "expo-task-manager";
import { store } from "../../store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../../env.json";
export const TASK_NAME = "BACKGROUND_LOCATION_TASK";
import * as Location from "expo-location";

if (!TaskManager.isTaskDefined(TASK_NAME)) {
  TaskManager.defineTask(TASK_NAME, async ({ data, error }) => {
    if (error)
      return console.log(
        "[BackgroundTask] ❌ Task error:",
        error.message || error,
      );

    const session = store.getState().sessions.currentSession;
    const token = await AsyncStorage.getItem("token");
    if (!token) {
      throw new Error("Token not found");
    }

    if (session && session.status === "enroute") {
      // Session is active – send the location
      const loc = data?.locations?.[0];
      if (!loc) return console.log("[BackgroundTask] ⚠ No location data");

      console.log(
        `[BackgroundTask] 📍 ${loc.coords.latitude}, ${loc.coords.longitude}`,
      );

      try {
        const rideId = session.data.id || session.id;
        console.log(
          `[BackgroundTask] 🚗 Sending location for ride ID: ${rideId}`,
        );
        const res = await fetch(
          `${API_BASE_URL}service-provider/live-location`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              session_id: rideId,
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            }),
          },
        );
        console.log(`[BackgroundTask] ✅ Server response: ${res.status}`);
      } catch (err) {
        console.log(
          "[BackgroundTask] ❌ Failed to send location:",
          err.message,
        );
      }
    } else {
      // No active enroute session → stop tracking
      console.log("[BG TASK] ❌ No active enroute session → stop");
      try {
        await Location.stopLocationUpdatesAsync(TASK_NAME);
      } catch (error) {
        console.log("[Tracking] ⚠️ Error stopping updates:", error.message);
      }
    }
  });
}
