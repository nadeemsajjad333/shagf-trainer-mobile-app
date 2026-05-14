// TrackingService.js
import * as Location from "expo-location";
import { TASK_NAME } from "./BackgroundTask";

export const startTracking = async () => {
  try {
    const hasStarted = await Location.hasStartedLocationUpdatesAsync(TASK_NAME);
    if (hasStarted) {
      console.log("[Tracking] Already running");
      return;
    }

    console.log("[Tracking] ▶ Starting location updates");

    await Location.startLocationUpdatesAsync(TASK_NAME, {
      accuracy: Location.Accuracy.BestForNavigation, // Use highest accuracy (GPS)
      timeInterval: 500, // Request updates as fast as possible
      distanceInterval: 50, // Request updates on any movement
      deferredUpdatesInterval: 0, // Do not defer updates at the library level
      deferredUpdatesDistance: 0, // Do not defer updates based on distance
      showsBackgroundLocationIndicator: true,
      pausesUpdatesAutomatically: false,
      foregroundService: {
        killServiceOnDestroy: false,
        notificationTitle: "Tracking your ride",
        notificationBody: "Location tracking is active",
        notificationColor: "#001A3D",
      },
    });

    // await Location.startLocationUpdatesAsync(TASK_NAME, {
    //   accuracy: Location.Accuracy.Highest,
    //   distanceInterval: 10,
    //   timeInterval: 10000,
    //   showsBackgroundLocationIndicator: true,
    //   pausesUpdatesAutomatically: false,
    //   foregroundService: {
    //     notificationTitle: "Tracking your ride",
    //     notificationBody: "Location tracking is active",
    //     notificationColor: "#001A3D",
    //   },
    // });

    console.log("[Tracking] ✅ Background location updates started");
  } catch (err) {
    console.error("[Tracking] ❌ Failed to start tracking:", err.message);
  }
};

export const stopTracking = async () => {
  try {
    const hasStarted = await Location.hasStartedLocationUpdatesAsync(TASK_NAME);

    if (!hasStarted) {
      console.log("[Tracking] Not running");
      return;
    }

    console.log("[Tracking] ⛔ Stopping location updates");

    await Location.stopLocationUpdatesAsync(TASK_NAME);

    console.log("[Tracking] ✅ Stopped successfully");
  } catch (err) {
    console.log("err", err);
    if (
      err?.message?.includes("TaskNotFoundException") ||
      err?.message?.includes("not found")
    ) {
      console.log("[Tracking] ⚠️ Task already stopped or not found");
      return;
    } else {
      // console.error("[Tracking] ❌ Stop error:", err.message);
    }
  }
};
