// BackgroundTask.js
import * as TaskManager from "expo-task-manager";
import { store } from "../../store";
import * as Location from "expo-location";
import { supabase } from "../pusher";
import { generateTrainerToken } from "../jwtHelper";

export const TASK_NAME = "BACKGROUND_LOCATION_TASK";

let activeChannel = null;
let currentRideId = null;
let currentToken = null;
let tokenExpiry = 0;
let pendingSend = false;
let subscriptionAttempt = 0;

async function ensureToken(rideId) {
  const now = Math.floor(Date.now() / 1000);
  if (currentToken && tokenExpiry - now > 300) {
    return currentToken;
  }
  // console.log("[BackgroundTask] 🔄 Refreshing token (expired or near expiry)");
  currentToken = await generateTrainerToken(String(rideId));
  tokenExpiry = Math.floor(Date.now() / 1000) + 86400;
  // console.log("[BackgroundTask] ✅ Token refreshed, expires in 24h");
  return currentToken;
}

async function ensureChannel(rideId) {
  const isChannelValid =
    activeChannel &&
    activeChannel._subscriptionStatus === "SUBSCRIBED" &&
    currentRideId === rideId;

  if (isChannelValid) {
    return true;
  }

  // Exponential backoff
  if (subscriptionAttempt > 0) {
    const delay = Math.min(1000 * Math.pow(2, subscriptionAttempt), 30000);
    console.log(
      `[BackgroundTask] ⏳ Reconnecting in ${delay}ms (attempt ${subscriptionAttempt})`,
    );
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  // console.log("[BackgroundTask] 🔌 Setting up channel...");
  if (activeChannel) {
    await supabase.removeChannel(activeChannel).catch(() => {});
    activeChannel = null;
  }

  const token = await ensureToken(rideId);
  await supabase.realtime.connect();
  await supabase.realtime.setAuth(token);

  const channelName = `session:${rideId}`;
  const channel = supabase.channel(channelName, { config: { private: true } });

  await new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error("Subscription timeout")),
      10000,
    );
    channel.subscribe((status, err) => {
      // console.log("here is the status", status);
      if (err) console.log("Error details:", JSON.stringify(err));
      if (status === "SUBSCRIBED") {
        clearTimeout(timeout);
        activeChannel = channel;
        currentRideId = rideId;
        subscriptionAttempt = 0;
        // console.log(`[BackgroundTask] ✅ Channel subscribed: ${channelName}`);
        resolve();
      } else if (status === "CHANNEL_ERROR") {
        clearTimeout(timeout);
        subscriptionAttempt++;
        reject(err || new Error("Channel error"));
      }
    });
  });

  return true;
}

if (!TaskManager.isTaskDefined(TASK_NAME)) {
  TaskManager.defineTask(TASK_NAME, async ({ data, error }) => {
    if (error) {
      // console.error("[BackgroundTask] ❌ Task error:", error.message);
      return;
    }

    let session = store.getState().sessions.currentSession;
    if (!session || session.status !== "enroute") {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const sessionRetry = store.getState().sessions.currentSession;
      if (sessionRetry && sessionRetry.status === "enroute") {
        session = sessionRetry;
      } else {
        if (activeChannel) {
          console.log(
            "[BackgroundTask] 🧹 Cleaning up channel (session ended)",
          );
          await supabase.removeChannel(activeChannel).catch(() => {});
          activeChannel = null;
          currentRideId = null;
          currentToken = null;
          tokenExpiry = 0;
          subscriptionAttempt = 0;
        }
        const hasStarted = await Location.hasStartedLocationUpdatesAsync(
          TASK_NAME,
        ).catch(() => false);
        if (hasStarted) {
          await Location.stopLocationUpdatesAsync(TASK_NAME).catch(() => {});
        }
        return;
      }
    }

    const loc = data?.locations?.[0];
    if (!loc) return;

    const rideId = session.data?.id || session.id;
    const coords = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };

    if (pendingSend) {
      // console.log(
      //   "[BackgroundTask] ⏸️ Skipping (previous send still in progress)",
      // );
      return;
    }
    pendingSend = true;

    try {
      await ensureChannel(rideId);
      await activeChannel.send({
        type: "broadcast",
        event: "location.updated",
        payload: {
          lat: coords.latitude,
          lng: coords.longitude,
          timestamp: new Date().toISOString(),
        },
      });
      console.log(
        `[BackgroundTask] 📍 Location sent: ${coords.latitude}, ${coords.longitude}`,
      );
    } catch (err) {
      // console.error("[BackgroundTask] ❌ Send failed:", err.message);
      // Force re‑initialization on next attempt
      if (activeChannel) {
        await supabase.removeChannel(activeChannel).catch(() => {});
        activeChannel = null;
        currentRideId = null;
        currentToken = null;
        tokenExpiry = 0;
      }
    } finally {
      pendingSend = false;
    }
  });
}
