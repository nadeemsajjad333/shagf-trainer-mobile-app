// utils/PusherService.js
import { Pusher } from "@pusher/pusher-websocket-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL, PUSHER_APP_KEY, PUSHER_CLUSTER } from "../env.json";

let pusherInstance = null;

export const getPusherInstance = async () => {
  if (pusherInstance) {
    const state = pusherInstance.connectionState || "unknown";
    console.log("[Pusher] Existing instance state:", state);

    if (state === "CONNECTED" || state === "CONNECTING") {
      return pusherInstance;
    }

    console.log("[Pusher] Discarding unhealthy instance");
    try {
      await pusherInstance.disconnect();
    } catch (_) {}
    pusherInstance = null;
  }

  const token = await AsyncStorage.getItem("token");
  if (!token) throw new Error("No auth token found");

  const pusher = Pusher.getInstance();
  console.log("[Pusher] Initializing new instance...");

  try {
    await pusher.init({
      apiKey: PUSHER_APP_KEY,
      cluster: PUSHER_CLUSTER,
      useTLS: true,
      onConnectionStateChange: (currentState, previousState) => {
        console.log(
          `[Pusher] State changed: ${previousState} → ${currentState}`,
        );
      },
      onError: (message, code, e) => {
        console.error(`[Pusher] Error: ${message} (code: ${code})`, e);
      },
      onAuthorizer: async (channelName, socketId) => {
        console.log(
          "[Pusher] Authorizing:",
          channelName,
          "socketId:",
          socketId,
        );

        const res = await fetch(`${API_BASE_URL}broadcasting/auth`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            channel_name: channelName,
            socket_id: socketId,
          }),
        });

        console.log(`[Pusher] Auth response: ${res.status}`);
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`Auth failed (${res.status}): ${text}`);
        }
        return await res.json();
      },
    });

    console.log("[Pusher] Connecting...");
    await pusher.connect();
    console.log("[Pusher] Connected successfully");

    pusherInstance = pusher;
    return pusher;
  } catch (err) {
    console.error("[Pusher] Init/Connect failed:", err);
    pusherInstance = null;
    throw err;
  }
};

// Subscribe and return the channel directly (official way)
export const subscribeToChannel = async (channelName) => {
  console.log(`[Pusher] Subscribing to: ${channelName}`);
  const pusher = await getPusherInstance();

  return new Promise((resolve, reject) => {
    pusher
      .subscribe({
        channelName,
        onSubscriptionSucceeded: (name, data) => {
          console.log(`[Pusher] ✅ Subscription succeeded: ${name}`);
          // Since subscribe() returns Promise<PusherChannel>, but we're using callback style,
          // we can get it via pusher.getChannel() after success
          const channel = pusher.getChannel(channelName);
          if (channel) {
            resolve(channel);
          } else {
            reject(
              new Error("Channel not found after successful subscription"),
            );
          }
        },
        onSubscriptionError: (name, message, err) => {
          console.error(
            `[Pusher] ❌ Subscription error ${name}: ${message}`,
            err,
          );
          reject(new Error(message || "Subscription failed"));
        },
      })
      .catch(reject);
  });
};

// Simple wrapper to get or subscribe
export const getOrSubscribeChannel = async (channelName) => {
  const pusher = await getPusherInstance();
  const existing = pusher.getChannel(channelName);
  if (existing) {
    console.log(`[Pusher] Using existing channel: ${channelName}`);
    return existing;
  }
  return await subscribeToChannel(channelName);
};

// Trigger client event (correct official syntax)

export const publishClientEvent = async (channelName, eventName, data) => {
  const channel = await getOrSubscribeChannel(channelName);

  const safeEventName = eventName.startsWith("client-")
    ? eventName
    : `client-${eventName}`;

  console.log(`[Pusher] Triggering ${safeEventName} on ${channelName}`, data);

  // FIX: Convert data to JSON string before sending (fixes Android crash)
  const dataToSend =
    typeof data === "object" && data !== null ? JSON.stringify(data) : data;

  await channel.trigger({
    eventName: safeEventName,
    data: dataToSend, // ← Must be string on Android
  });

  console.log("[Pusher] ✅ Client event sent successfully");
};
