// LocationSender.js
import { store } from "../../store";
import { supabase } from "../pusher";
import { generateTrainerToken } from "../jwtHelper";

let activeChannel = null;
let currentRideId = null;
let currentToken = null;
let tokenExpiry = 0;
let subscriptionAttempt = 0;
let pendingSend = false;

async function ensureToken(rideId) {
  const now = Math.floor(Date.now() / 1000);
  if (currentToken && tokenExpiry - now > 300) return currentToken;

  currentToken = await generateTrainerToken(String(rideId));
  tokenExpiry = Math.floor(Date.now() / 1000) + 86400;
  return currentToken;
}

async function ensureChannel(rideId) {
  if (
    activeChannel &&
    activeChannel._subscriptionStatus === "SUBSCRIBED" &&
    currentRideId === rideId
  ) {
    return true;
  }

  if (subscriptionAttempt > 0) {
    const delay = Math.min(1000 * Math.pow(2, subscriptionAttempt), 30000);
    await new Promise((r) => setTimeout(r, delay));
  }

  if (activeChannel) {
    await supabase.removeChannel(activeChannel).catch(() => {});
    activeChannel = null;
  }

  const token = await ensureToken(rideId);
  await supabase.realtime.connect();
  await supabase.realtime.setAuth(token);

  const channelName = `session:${rideId}`;
  const channel = supabase.channel(channelName, { config: { private: true } });

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error("Subscription timeout")),
      10000,
    );

    channel.subscribe((status, err) => {
      if (status === "SUBSCRIBED") {
        clearTimeout(timeout);
        activeChannel = channel;
        currentRideId = rideId;
        subscriptionAttempt = 0;
        resolve(true);
      } else if (status === "CHANNEL_ERROR") {
        clearTimeout(timeout);
        subscriptionAttempt++;
        reject(err || new Error("Channel error"));
      }
    });
  });
}

export async function sendLocation(lat, lng, isForced = false) {
  if (pendingSend) return false;

  const session = store.getState().sessions.currentSession;
  if (!session || session.status !== "enroute") return false;

  pendingSend = true;

  try {
    const rideId = session.data?.id || session.id;
    await ensureChannel(rideId);

    try {
      await activeChannel.send({
        type: "broadcast",
        event: "location.updated",
        payload: {
          lat,
          lng,
          timestamp: new Date().toISOString(),
          isForced,
        },
      });
    } catch (e) {
      console.log("err while sending", e);
    }

    console.log(
      `[LocationSender] 📍 ${isForced ? "FORCED" : "Movement"} sent → ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
    );
    return true;
  } catch (err) {
    // console.error("[LocationSender] ❌ Send failed:", err.message);
    if (activeChannel) {
      await supabase.removeChannel(activeChannel).catch(() => {});
      activeChannel = null;
      currentRideId = null;
    }
    return false;
  } finally {
    pendingSend = false;
  }
}

// Cleanup function
export function cleanupLocationSender() {
  if (activeChannel) {
    supabase.removeChannel(activeChannel).catch(() => {});
    activeChannel = null;
    currentRideId = null;
  }
}
