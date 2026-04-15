// utils/PusherService.js
import { Pusher } from "@pusher/pusher-websocket-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL, PUSHER_APP_KEY, PUSHER_CLUSTER } from "../env.json";

let pusherInstance = null;
let isConnecting = false;

export const getPusherInstance = async () => {
  if (pusherInstance && pusherInstance.connectionState === "CONNECTED") {
    return pusherInstance;
  }

  if (isConnecting) {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    return getPusherInstance();
  }

  isConnecting = true;
  console.log("[Pusher] Initializing new instance...");

  try {
    const token = await AsyncStorage.getItem("token");
    if (!token) throw new Error("No auth token");

    const pusher = Pusher.getInstance();

    await pusher.init({
      apiKey: PUSHER_APP_KEY,
      cluster: PUSHER_CLUSTER,
      useTLS: true,
      onConnectionStateChange: (curr, prev) => {
        console.log(`[Pusher] State: ${prev} → ${curr}`);
      },
      onError: (msg, code, e) => console.error("[Pusher] Error:", msg, code, e),
      onAuthorizer: async (channelName, socketId) => {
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
        if (!res.ok) throw new Error("Auth failed");
        return await res.json();
      },
    });

    await pusher.connect();

    // Wait for full connection
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error("Pusher timeout")),
        10000,
      );
      const check = () => {
        if (pusher.connectionState === "CONNECTED") {
          clearTimeout(timeout);
          resolve();
        } else {
          setTimeout(check, 400);
        }
      };
      check();
    });

    pusherInstance = pusher;
    console.log("[Pusher] ✅ Fully connected");
    return pusher;
  } catch (err) {
    console.error("[Pusher] Init failed:", err);
    pusherInstance = null;
    throw err;
  } finally {
    isConnecting = false;
  }
};

export const publishClientEvent = async (
  channelName,
  eventName,
  data,
  retries = 0,
) => {
  const MAX_RETRIES = 4;

  try {
    const pusher = await getPusherInstance();
    const safeEventName = eventName.startsWith("client-")
      ? eventName
      : `client-${eventName}`;

    let channel = pusher.getChannel(channelName);

    // If channel doesn't exist or is not ready, subscribe and wait
    if (!channel || pusher.connectionState !== "CONNECTED") {
      console.log(
        `[Pusher] Channel not ready (${pusher.connectionState}), subscribing...`,
      );
      channel = await pusher.subscribe({ channelName });

      // Wait longer for subscription to be confirmed (critical for background)
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(
          () => reject(new Error("Subscription timeout")),
          8000,
        );

        const checkReady = () => {
          const currentChannel = pusher.getChannel(channelName);
          if (currentChannel && pusher.connectionState === "CONNECTED") {
            clearTimeout(timeout);
            resolve(currentChannel);
          } else {
            setTimeout(checkReady, 400);
          }
        };
        checkReady();
      });
    }

    // if (requireCustomerPresent) {
    //   if (!channel.members) {
    //     console.warn("[Pusher] Not a presence channel");
    //   } else {
    //     console.log("channel.members.count:", channel);
    //     // members.count includes the trainer (current user)
    //     const hasCustomer = channel.members.count > 1;
    //     if (!hasCustomer) {
    //       console.log("[Pusher] Customer not present, skipping event");
    //       return;
    //     }
    //     console.log("[Pusher] Customer present, proceeding");
    //   }
    // }
    const payload =
      typeof data === "object" && data !== null ? JSON.stringify(data) : data;

    console.log(`[Pusher] Triggering ${safeEventName} on ${channelName}`);

    await channel.trigger({
      eventName: safeEventName,
      data: payload,
    });

    console.log("[Pusher] ✅ Client event sent successfully");
  } catch (err) {
    console.error(`[Pusher] Publish failed (retry ${retries}):`, err.message);

    if (retries < MAX_RETRIES) {
      const delay = 1000 * (retries + 1);
      console.log(`[Pusher] Retrying in ${delay}ms...`);
      await new Promise((r) => setTimeout(r, delay));
      return publishClientEvent(channelName, eventName, data, retries + 1);
    }

    console.error("[Pusher] All retries failed");
    throw err;
  }
};
