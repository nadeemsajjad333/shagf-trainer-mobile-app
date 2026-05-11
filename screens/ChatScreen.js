//chat screen  trainer app

import React, { useContext, useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Alert,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import tailwind from "twrnc";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { LanguageContext } from "../context/LanguageContext";
import Nav from "../components/Nav";
import { API_BASE_URL } from "../env.json";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getOrSubscribeChannel,
  getPusherInstance,
  initializePusher,
  resetPusher,
} from "../utils/PusherService";
import { RoleContext } from "../context/RoleContext";

const ChatScreen = () => {
  const navigation = useNavigation();
  const { language } = useContext(LanguageContext);
  const route = useRoute();
  const sessionID = route?.params?.sessionID;
  const receiverId = route?.params?.receiverId;
  const { role } = useContext(RoleContext);
  console.log("role", role);
  const APPTYPE = role === "teacher" ? "education" : "fitness";
  console.log("sessionID", sessionID);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const [userId, setUserId] = useState(null);
  const [token, setToken] = useState(null);

  const channelRef = useRef(null);
  const flatListRef = useRef(null);
  const [keyboardStatus, setKeyboardStatus] = useState(false);

  // Keyboard listener
  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardStatus(true),
    );
    const hideSub = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardStatus(false),
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Get user ID and token from AsyncStorage
  useEffect(() => {
    const getUserData = async () => {
      try {
        const id = await AsyncStorage.getItem("code");
        const storedToken = await AsyncStorage.getItem("token");

        setToken(storedToken); // ✅ this now triggers the channel effect
        if (id) {
          const parsed = JSON.parse(id);
          setUserId(parsed);
        }
      } catch (e) {
        console.log("AsyncStorage Error:", e);
      }
    };
    getUserData();
  }, []);
  // Add this function inside ChatScreen component
  const GetChatHistory = async () => {
    try {
      const res = await fetch(
        `${API_BASE_URL}customer/chat-session-history/${APPTYPE}/${sessionID}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) throw new Error("Failed to fetch chat history");

      const data = await res.json();
      console.log("📥 Chat History:", JSON.stringify(data));

      if (data?.status === true && Array.isArray(data?.messages)) {
        const formattedMessages = data.messages.map((msg) => ({
          id: msg.id.toString(),
          text: msg.message,
          timestamp: new Date(msg.created_at),
          sender: String(msg.sender_id) === String(userId) ? "user" : "other",
        }));

        setMessages(formattedMessages);

        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 400);
      }
    } catch (error) {
      console.error("❌ GetChatHistory Error:", error);
    }
  };

  // Load chat history once userId and token are ready
  useEffect(() => {
    if (sessionID && token && userId) {
      GetChatHistory();
    }
  }, [sessionID, token, userId]);
  // Subscribe to private channel when sessionId is available
  // ✅ Single combined effect — init Pusher THEN subscribe
  useEffect(() => {
    if (!sessionID || !userId || !token) return;

    const channelName = `private-shagf.chat.${APPTYPE}.${sessionID}`;
    let subscribed = true;

    const setupChannel = async () => {
      try {
        resetPusher()
        // ✅ Must init before subscribing
        await initializePusher();

        const channel = await getOrSubscribeChannel(channelName, (event) => {
          console.log("🔥 TRAINER RAW EVENT:", JSON.stringify(event));

          if (event.eventName !== "message.sent") return;
          if (!subscribed) return;

          let data = event.data;
          if (typeof data === "string") {
            try {
              data = JSON.parse(data);
            } catch (_) {}
          }

          const msg = data?.message;
          if (!msg) return;

          // Skip own messages (already added optimistically)
          if (String(msg.sender_id) === String(userId)) {
            console.log("⏭️ Skipped own message");
            return;
          }

          setMessages((prev) => [
            ...prev,
            {
              id: msg.id?.toString() || Date.now().toString(),
              text: msg.message,
              sender: "other",
              timestamp: msg.created_at ? new Date(msg.created_at) : new Date(),
            },
          ]);

          setTimeout(
            () => flatListRef.current?.scrollToEnd({ animated: true }),
            100,
          );
        });

        channelRef.current = channel;
        console.log("✅ Trainer subscribed to:", channelName);
      } catch (err) {
        console.error("❌ Trainer channel error:", err);
        Alert.alert("Chat Error", "Failed to connect to chat channel.");
      }
    };

    setupChannel();

    return () => {
      subscribed = false;
      channelRef.current = null;
      getPusherInstance()
        .then((pusher) => pusher.unsubscribe({ channelName }))
        .catch((e) => console.warn("Cleanup failed:", e));
    };
  }, [sessionID, userId, token]); // ✅ token in deps

  // ✅ Remove the separate initPusher useEffect entirely
  useEffect(() => {
    const initPusher = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        if (!token) return; // ✅ Don't init if not logged in
        await initializePusher();
      } catch (e) {
        console.log("Pusher early init failed", e);
      }
    };
    initPusher();
  }, []);
  // Send Message
  const sendMessage = async () => {
    if (!message.trim() || !userId || !token) {
      Alert.alert("Error", "Cannot send empty message");
      return;
    }

    const tempId = Date.now().toString(); // Temporary ID
    const messageText = message.trim();

    // 1. Optimistic UI update: Add message immediately with a 'sending' status
    const optimisticMessage = {
      id: tempId,
      text: messageText,
      sender: "user",
      timestamp: new Date(),
      sending: true, // Add this flag
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    setMessage(""); // Clear input immediately

    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

    const payload = {
      message: messageText,
      receiver_id: receiverId,
      session_id: sessionID,
      app_type: APPTYPE,
    };

    try {
      const res = await fetch(`${API_BASE_URL}customer/send-message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (res.ok) {
        // 2. Replace the temporary message with the real one from the server
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === tempId
              ? {
                  ...msg,
                  id: result.message_id?.toString() || msg.id, // Update to real DB ID
                  sending: false,
                }
              : msg,
          ),
        );
      } else {
        // If failed, remove the message or show error
        setMessages((prev) => prev.filter((msg) => msg.id !== tempId));
        Alert.alert("Error", result.message || "Failed to send message");
      }
    } catch (error) {
      setMessages((prev) => prev.filter((msg) => msg.id !== tempId));
      console.error("❌ Send Message Error:", error);
    }
  };

  const renderItem = ({ item }) => {
    let timeStr = "";
    if (item.timestamp) {
      const date =
        item.timestamp instanceof Date
          ? item.timestamp
          : new Date(item.timestamp);
      timeStr = date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    return (
      <View
        style={[
          tailwind`m-1 px-4 py-3 rounded-xl max-w-[75%]`,
          item.sender === "user"
            ? [tailwind`self-end`, styles.userMessage]
            : [tailwind`self-start`, styles.otherMessage],
          // Reduce opacity if currently sending
          item.sending && { opacity: 0.7 },
        ]}
      >
        <View style={tailwind`flex-row items-end`}>
          <Text style={tailwind`text-white`}>{item.text}</Text>
        </View>

        <View style={tailwind`flex-row justify-end items-center mt-1`}>
          {timeStr && (
            <Text style={tailwind`text-[10px] text-gray-300 opacity-80 mr-1`}>
              {timeStr}
            </Text>
          )}
          {/* Optional: Show a tiny clock icon if sending */}
          {item.sending && <Feather name="clock" size={10} color="white" />}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : keyboardStatus
            ? "height"
            : undefined
      }
    >
      <View style={{ flex: 1 }}>
        <LinearGradient
          colors={["#114567", "#001A3D"]}
          style={[tailwind`flex-1 pt-15`, styles.gradient]}
        >
          {/* Header */}
          <View
            style={tailwind`ml-5 mr-5 flex-row justify-between items-center mb-4`}
          >
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Feather
                name={language === "ar" ? "arrow-right" : "arrow-left"}
                size={24}
                color="white"
                style={[
                  tailwind`p-2 rounded-md`,
                  { backgroundColor: "#557890" },
                ]}
              />
            </TouchableOpacity>
            <Text style={tailwind`text-white text-lg`}>Chat</Text>
            <View />
          </View>

          {/* Messages List */}
          {/* Messages Area */}
          <ScrollView
            ref={flatListRef}
            style={tailwind`flex-1`}
            contentContainerStyle={tailwind`p-4 ${keyboardStatus?'pb-20':'pb-37'}`}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => {
              flatListRef.current?.scrollToEnd({ animated: true });
            }}
          >
            {messages.map((item) => (
              <View
                key={item.id}
                style={[
                  tailwind`m-1 px-4 py-3 rounded-xl max-w-[75%]`,
                  item.sender === "user"
                    ? [tailwind`self-end`, styles.userMessage]
                    : [tailwind`self-start`, styles.otherMessage],
                  item.sending && { opacity: 0.7 },
                ]}
              >
                <View style={tailwind`flex-row items-end`}>
                  <Text style={tailwind`text-white`}>{item.text}</Text>
                </View>

                <View style={tailwind`flex-row justify-end items-center mt-1`}>
                  {item.timestamp && (
                    <Text
                      style={tailwind`text-[10px] text-gray-300 opacity-80 mr-1`}
                    >
                      {item.timestamp instanceof Date
                        ? item.timestamp.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : new Date(item.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                    </Text>
                  )}
                  {item.sending && (
                    <Feather name="clock" size={10} color="white" />
                  )}
                </View>
              </View>
            ))}
          </ScrollView>

          {/* Input Area */}

          <View
            style={[
              styles.inputContainer,
              { bottom: keyboardStatus ? 10 : 80 },
            ]}
          >
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Type a message..."
              placeholderTextColor="#6B7D8E"
              style={styles.input}
              multiline
            />
            <TouchableOpacity onPress={sendMessage} style={styles.sendButton}>
              <Feather name="send" size={20} color="white" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {!keyboardStatus && <Nav />}
      </View>
    </KeyboardAvoidingView>
  );
};

export default ChatScreen;

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  userMessage: { backgroundColor: "#0E6AAD" },
  otherMessage: { backgroundColor: "#1E2F45" },
  inputContainer: {
    position: "absolute",
    left: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#041F37",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#0E6AAD",
  },
  input: {
    flex: 1,
    color: "white",
    paddingHorizontal: 10,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: "#0E6AAD",
    padding: 10,
    borderRadius: 10,
  },
});
