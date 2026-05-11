//pusher service trainer app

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
        } catch (_) { }
        pusherInstance = null;
    }

    const token = await AsyncStorage.getItem("token");
    if (!token) throw new Error("No auth token found");

    const pusher = Pusher.getInstance();
    console.log("[Pusher] Initializing new Pusher instance...");

    try {
        await pusher.init({
            apiKey: PUSHER_APP_KEY,
            cluster: PUSHER_CLUSTER,
            useTLS: true,

            onConnectionStateChange: (currentState, previousState) => {
                console.log(`[Pusher] Connection changed: ${previousState} → ${currentState}`);
            },

            onError: (message, code, e) => {
                console.error(`[Pusher] Error: ${message} (code: ${code})`, e);
            },

            onAuthorizer: async (channelName, socketId) => {
                console.log(`🔑 onAuthorizer CALLED for: ${channelName} | socketId: ${socketId}`);

                try {
                    const currentToken = await AsyncStorage.getItem("token");
                    console.log('currentToken',currentToken)
                    if (!currentToken) throw new Error("No token available");

                    const res = await fetch(`${API_BASE_URL}customer/broadcasting/auth`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${currentToken}`,
                        },
                        body: JSON.stringify({
                            channel_name: channelName,
                            socket_id: socketId,
                        }),
                    });

                    console.log(`🔑 Auth endpoint responded with status: ${res.status}`);

                    if (!res.ok) {
                        const errorText = await res.text();
                        console.error(`❌ Auth failed: ${res.status} - ${errorText}`);
                        throw new Error(`Authentication failed (${res.status})`);
                    }

                    const authData = await res.json();
                    console.log("✅ Auth successful:", authData);
                    return authData;
                } catch (err) {
                    console.error("❌ onAuthorizer failed:", err);
                    throw err;
                }
            },
        });

        console.log("[Pusher] Connecting...");
        await pusher.connect();
        console.log("[Pusher] ✅ Connected successfully");

        pusherInstance = pusher;
        return pusher;
    } catch (err) {
        console.error("[Pusher] Init/Connect failed:", err);
        pusherInstance = null;
        throw err;
    }
};
export const initializePusher = async () => {
    try {
        console.log("[Pusher] Initializing early for onboarding...");
        const pusher = await getPusherInstance();
        console.log("[Pusher] ✅ Early initialization successful");
        return pusher;
    } catch (err) {
        console.error("[Pusher] Early initialization failed:", err);
        throw err;
    }
};
export const getOrSubscribeChannel = async (channelName, onEvent) => {
    const pusher = await getPusherInstance();
    const existing = pusher.getChannel(channelName);

    if (existing) {
        console.log(`[Pusher] Using existing channel: ${channelName}`);
        // Re-subscribe to refresh the event handler
        await pusher.unsubscribe({ channelName });
    }

    console.log(`[Pusher] Subscribing to channel: ${channelName}`);

    return new Promise((resolve, reject) => {
        pusher
            .subscribe({
                channelName,
                onEvent: (event) => {
                    console.log(`[Pusher] Event received on ${channelName}:`, event);
                    if (onEvent) onEvent(event);
                },
                onSubscriptionSucceeded: (name, data) => {
                    console.log(`✅ Subscription succeeded: ${name}`);
                    const channel = pusher.getChannel(channelName);
                    if (channel) resolve(channel);
                    else reject(new Error('Channel not found after subscription'));
                },
                onSubscriptionError: (name, message, err) => {
                    console.error(`❌ Subscription error for ${name}:`, err);
                    reject(new Error(message || 'Subscription failed'));
                },
            })
            .catch(reject);
    });
};

export const resetPusher = () => {
  isInitialized = false;
  pusherInstance = null;
};
