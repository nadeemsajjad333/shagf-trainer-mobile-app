// TrackingService.js
import * as Location from "expo-location";
import { TASK_NAME } from "./BackgroundTask";
import { sendLocation } from "./LocationSender";
import { store } from "../../store"; // ← Import store

let heartbeatInterval = null;
let isTrackingActive = false;

export const startTracking = async () => {
  try {
    if (isTrackingActive) return;

    const hasStarted = await Location.hasStartedLocationUpdatesAsync(TASK_NAME);
    if (!hasStarted) {
      await Location.startLocationUpdatesAsync(TASK_NAME, {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 7000,
        distanceInterval: 50,
        deferredUpdatesInterval: 0,
        deferredUpdatesDistance: 0,
        pausesUpdatesAutomatically: false,
        showsBackgroundLocationIndicator: true,
        foregroundService: {
          killServiceOnDestroy: false,
          notificationTitle: "Tracking your ride",
          notificationBody: "Location tracking is active",
          notificationColor: "#001A3D",
        },
      });
    }

    // Heartbeat for stationary tracking
    if (heartbeatInterval) clearInterval(heartbeatInterval);

    heartbeatInterval = setInterval(async () => {
      if (!isTrackingActive) return;

      const session = store.getState().sessions.currentSession;
      if (!session || session.status !== "enroute") return;

      try {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.BestForNavigation,
          timeout: 10000,
        });

        if (location?.coords) {
          await sendLocation(
            location.coords.latitude,
            location.coords.longitude,
            true,
          );
        }
      } catch (err) {
        // Silent for temporary errors
      }
    }, 12000); // Every 12 seconds

    isTrackingActive = true;
    // console.log("[Tracking] ✅ Tracking + Stationary Heartbeat started");
  } catch (err) {
    // console.error("[Tracking] Start failed:", err);
  }
};

export const stopTracking = async () => {
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }
  isTrackingActive = false;
  await Location.stopLocationUpdatesAsync(TASK_NAME).catch(() => {});
  console.log("[Tracking] ✅ Tracking stopped");
};
