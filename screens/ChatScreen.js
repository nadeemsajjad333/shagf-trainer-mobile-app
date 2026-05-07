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
} from "../utils/PusherService";
import { RoleContext } from "../context/RoleContext";

const ChatScreen = () => {
  const navigation = useNavigation();
  const { language } = useContext(LanguageContext);
  const route = useRoute();
  const sessionID = route?.params?.sessionID;
  const receiverId = route?.params?.receiverId;
  const { role } = useContext(RoleContext);
console.log('role',role)
const APPTYPE=role==='teacher'?'education':'fitness'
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
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!res.ok) throw new Error('Failed to fetch chat history');

    const data = await res.json();
    console.log('📥 Chat History:', JSON.stringify(data));

    if (data?.status === true && Array.isArray(data?.messages)) {
      const formattedMessages = data.messages.map((msg) => ({
        id: msg.id.toString(),
        text: msg.message,
        timestamp: new Date(msg.created_at),
        sender: String(msg.sender_id) === String(userId) ? 'user' : 'other'
      }));

      setMessages(formattedMessages);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 400);
    }
  } catch (error) {
    console.error('❌ GetChatHistory Error:', error);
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
      // ✅ Must init before subscribing
      await initializePusher();

      const channel = await getOrSubscribeChannel(channelName, (event) => {
        console.log('🔥 TRAINER RAW EVENT:', JSON.stringify(event));

        if (event.eventName !== 'message.sent') return;
        if (!subscribed) return;

        let data = event.data;
        if (typeof data === 'string') {
          try { data = JSON.parse(data); } catch (_) {}
        }

        const msg = data?.message;
        if (!msg) return;

        // Skip own messages (already added optimistically)
        if (String(msg.sender_id) === String(userId)) {
          console.log('⏭️ Skipped own message');
          return;
        }

        setMessages((prev) => [
          ...prev,
          {
            id: msg.id?.toString() || Date.now().toString(),
            text: msg.message,
            sender: 'other'
          }
        ]);

        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      });

      channelRef.current = channel;
      console.log('✅ Trainer subscribed to:', channelName);
    } catch (err) {
      console.error('❌ Trainer channel error:', err);
      Alert.alert('Chat Error', 'Failed to connect to chat channel.');
    }
  };

  setupChannel();

  return () => {
    subscribed = false;
    channelRef.current = null;
    getPusherInstance()
      .then((pusher) => pusher.unsubscribe({ channelName }))
      .catch((e) => console.warn('Cleanup failed:', e));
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

    const payload = {
      message: message.trim(),
      receiver_id: receiverId,
      session_id: sessionID,
      app_type:APPTYPE
    };

    try {
      console.log("📤 Sending message...", payload);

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
      console.log("📥 Send message response:", result);

      if (res.ok) {
        // Set session ID if this is the first message
        // if (result.session_id && !sessionID) {
        //     console.log('🆕 New Session Created:', result.session_id);
        //     setSessionId(result.session_id);
        // }

        // Optimistic UI update
        setMessages((prev) => [
          ...prev,
          { id: Date.now().toString(), text: message.trim(), sender: "user" },
        ]);

        setMessage("");
        setTimeout(
          () => flatListRef.current?.scrollToEnd({ animated: true }),
          100,
        );
      } else {
        Alert.alert("Error", result.message || "Failed to send message");
      }
    } catch (error) {
      console.error("❌ Send Message Error:", error);
      Alert.alert(
        "Network Error",
        "Failed to send message. Please check your connection.",
      );
    }
  };

  const renderItem = ({ item }) => (
    <View
      style={[
        tailwind`m-1 px-4 py-3 rounded-xl max-w-[75%]`,
        item.sender === "user"
          ? [tailwind`self-end`, styles.userMessage]
          : [tailwind`self-start`, styles.otherMessage],
      ]}
    >
      <Text style={tailwind`text-white`}>{item.text}</Text>
    </View>
  );

  return (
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
              style={[tailwind`p-2 rounded-md`, { backgroundColor: "#557890" }]}
            />
          </TouchableOpacity>
          <Text style={tailwind`text-white text-lg`}>Chat</Text>
          <View />
        </View>

        {/* Messages List */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={tailwind`p-4 pb-32`}
          showsVerticalScrollIndicator={false}
        />

        {/* Input Area */}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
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
        </KeyboardAvoidingView>
      </LinearGradient>

      {!keyboardStatus && <Nav />}
    </View>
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