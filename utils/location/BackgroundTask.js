// BackgroundTask.js
import * as TaskManager from "expo-task-manager";
import { store } from "../../store";
import * as Location from "expo-location";
import { supabase } from "../pusher";
export const TASK_NAME = "BACKGROUND_LOCATION_TASK";

// Keep a reference to the active channel across task calls
let activeChannel = null;
let currentRideId = null;

if (!TaskManager.isTaskDefined(TASK_NAME)) {
  TaskManager.defineTask(TASK_NAME, async ({ data, error }) => {
    if (error) {
      console.log("[BackgroundTask] ❌ Task error:", error.message || error);
      return;
    }

    const session = store.getState().sessions.currentSession;

    // Stop location updates if no active enroute session
    if (!session || session.status !== "enroute") {
      console.log("[BackgroundTask] ❌ No active enroute session");
      const hasStarted = await Location.hasStartedLocationUpdatesAsync(
        TASK_NAME,
      ).catch(() => false);
      if (hasStarted) {
        console.log("[BackgroundTask] Stopping location updates");
        await Location.stopLocationUpdatesAsync(TASK_NAME).catch(() => {});
      }
      // Clean up channel if it exists
      if (activeChannel) {
        await supabase.removeChannel(activeChannel);
        activeChannel = null;
        currentRideId = null;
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

    // Ensure we have a subscribed channel for this ride
    try {
      // If ride changed, clean up old channel
      if (currentRideId !== rideId && activeChannel) {
        await supabase.removeChannel(activeChannel);
        activeChannel = null;
        currentRideId = null;
      }

      // Create or reuse channel
      if (!activeChannel) {
        const channelName = `session:${rideId}`;
        // Public channel – no authentication required
        activeChannel = supabase.channel(channelName, {
          config: { private: false },
        });

        // Subscribe and wait for confirmation (with timeout)
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(
            () => reject(new Error("Subscription timeout")),
            7000,
          );
          activeChannel.subscribe((status) => {
            if (status === "SUBSCRIBED") {
              clearTimeout(timeout);
              currentRideId = rideId;
              resolve();
            } else if (status === "CHANNEL_ERROR") {
              clearTimeout(timeout);
              reject(new Error("Channel subscription error"));
            }
          });
        });
        console.log(
          `[BackgroundTask] ✅ Subscribed to channel: ${channelName}`,
        );
      }

      // Send location broadcast with retry (max 2 attempts)
      let attempts = 0;
      const maxAttempts = 2;
      let sent = false;

      while (!sent && attempts < maxAttempts) {
        try {
          await activeChannel.send({
            type: "broadcast",
            event: "location.updated",
            payload: {
              lat: coords.latitude,
              lng: coords.longitude,
              timestamp: new Date().toISOString(),
            },
          });
          console.log("[BackgroundTask] ✅ Location broadcasted via Supabase");
          sent = true;
        } catch (sendErr) {
          attempts++;
          console.error(
            `[BackgroundTask] Send attempt ${attempts} failed:`,
            sendErr.message,
          );
          if (attempts === maxAttempts) throw sendErr;
          await new Promise((r) => setTimeout(r, 500)); // brief delay before retry
        }
      }
    } catch (err) {
      console.error(
        "[BackgroundTask] ❌ Failed to send via Supabase:",
        err.message,
      );
      // If channel failed, invalidate it so next run recreates
      if (activeChannel) {
        await supabase.removeChannel(activeChannel).catch(() => {});
        activeChannel = null;
        currentRideId = null;
      }
    }
  });
}
