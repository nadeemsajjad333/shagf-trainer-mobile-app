// BackgroundTask.js
import * as TaskManager from "expo-task-manager";
import { store } from "../../store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { publishClientEvent } from "../pusher";

export const TASK_NAME = "BACKGROUND_LOCATION_TASK";

if (!TaskManager.isTaskDefined(TASK_NAME)) {
  TaskManager.defineTask(TASK_NAME, async ({ data, error }) => {
    if (error) {
      console.log("[BackgroundTask] ❌ Task error:", error.message || error);
      return;
    }

    const session = store.getState().sessions.currentSession;

    // Early return - do NOT call stop every time
    if (!session || session.status !== "enroute") {
      console.log("[BackgroundTask] ❌ No active enroute session");
      // Only try to stop if it's actually running (avoid spam)
      const hasStarted = await Location.hasStartedLocationUpdatesAsync(
        TASK_NAME,
      ).catch(() => false);
      if (hasStarted) {
        console.log("[BackgroundTask] Stopping location updates");
        await Location.stopLocationUpdatesAsync(TASK_NAME).catch(() => {});
      }
      return;
    }

    const loc = data?.locations?.[0];
    if (!loc) {
      console.log("[BackgroundTask] ⚠ No location data");
      return;
    }

    const rideId = session.data?.id || session.id;
    const coords = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };

    console.log(`[BackgroundTask] 📍 ${coords.latitude}, ${coords.longitude}`);

    try {
      await publishClientEvent(
        `private-trainer.session.${rideId}`,
        "location.updated",
        {
          lat: coords.latitude,
          lng: coords.longitude,
          timestamp: new Date().toISOString(),
        },
      );
    } catch (err) {
      console.error(
        "[BackgroundTask] ❌ Failed to send via Pusher:",
        err.message,
      );
    }
  });
}
