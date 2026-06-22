// BackgroundTask.js
import * as TaskManager from "expo-task-manager";
import * as Location from "expo-location";
import { sendLocation, cleanupLocationSender } from "./LocationSender";
import { store } from "../../store";

export const TASK_NAME = "BACKGROUND_LOCATION_TASK";

let lastSentTime = 0;

if (!TaskManager.isTaskDefined(TASK_NAME)) {
  TaskManager.defineTask(TASK_NAME, async ({ data, error }) => {
    if (error) {
      // console.error("[BackgroundTask] ❌ Task error:", error.message);
      return;
    }

    const now = Date.now();

    // Session check
    const session = store.getState().sessions.currentSession; // you need to import store
    if (!session || session.status !== "enroute") {
      cleanupLocationSender();
      return;
    }

    let coords = null;
    let isForced = false;

    const loc = data?.locations?.[0];
    if (loc?.coords) {
      coords = loc.coords;
      console.log("[BackgroundTask] 📍 Movement detected", loc?.coords);
    } else if (now - lastSentTime > 15000) {
      try {
        console.log("[BackgroundTask] ⏳ Forcing location...");
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
          timeout: 12000,
        });

        if (location?.coords) {
          coords = location.coords;
          isForced = true;
        }
      } catch (err) {
        if (!err.message?.includes("kCLErrorDomain")) {
          console.error("[BackgroundTask] Force failed:", err.message);
        }
      }
    }

    if (!coords) return;

    if (now - lastSentTime < 7000) return; // rate limit

    const success = await sendLocation(
      coords.latitude,
      coords.longitude,
      isForced,
    );
    if (success) lastSentTime = now;
  });
}
