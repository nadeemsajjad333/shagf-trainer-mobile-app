import React, { useContext, useEffect, useState, useRef } from 'react';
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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import tailwind from 'twrnc';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LanguageContext } from '../context/LanguageContext';
import Nav from '../components/Nav';
import { API_BASE_URL } from '../env.json';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getOrSubscribeChannel } from '../utils/PusherService';

const ChatScreen = () => {
    const navigation = useNavigation();
    const { language } = useContext(LanguageContext);

    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([
        { id: '1', text: 'Hello 👋', sender: 'other' },
    ]);

    const [userId, setUserId] = useState(null);
    const [token, setToken] = useState(null);
    const [receiverId] = useState(1372);
    const [sessionId, setSessionId] = useState(null);

    const channelRef = useRef(null);
    const flatListRef = useRef(null);
    const [keyboardStatus, setKeyboardStatus] = useState(false);

    // Keyboard listener
    useEffect(() => {
        const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardStatus(true));
        const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardStatus(false));
        return () => {
            showSub.remove();
            hideSub.remove();
        };
    }, []);

    // Get user ID and token from AsyncStorage
    useEffect(() => {
        const getUserData = async () => {
            try {
                const id = await AsyncStorage.getItem('code');
                const storedToken = await AsyncStorage.getItem('token');

                setToken(storedToken);
                if (id) {
                    const parsed = JSON.parse(id);
                    setUserId(parsed);
                    console.log('Current User ID:', parsed);
                }
            } catch (e) {
                console.log('AsyncStorage Error:', e);
            }
        };
        getUserData();
    }, []);

    // Subscribe to private channel when sessionId is available
    useEffect(() => {
        if (!sessionId || !userId) {
            console.log('⏳ Waiting for sessionId and userId before subscribing...');
            return;
        }

        const channelName = `private-shagf.chat.${sessionId}`;
        console.log(`🚀 Starting subscription to: ${channelName}`);

        const setupChannel = async () => {
            try {
                // Clean up previous channel
                if (channelRef.current) {
                    console.log('🧹 Unbinding previous channel');
                    channelRef.current.unbind('NewMessage');
                    channelRef.current = null;
                }

                console.log('📡 Calling getOrSubscribeChannel...');
                const channel = await getOrSubscribeChannel(channelName);
                channelRef.current = channel;

                console.log(`✅ Successfully subscribed to ${channelName}`);

                // Bind to new message event
                channel.bind('NewMessage', (data) => {
                    console.log('📨 New Message received from Pusher:', data);

                    setMessages((prev) => [
                        ...prev,
                        {
                            id: Date.now().toString(),
                            text: data.message || data.text,
                            sender: String(data.sender_id) === String(userId) ? 'user' : 'other',
                        },
                    ]);

                    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
                });
            } catch (err) {
                console.error('❌ Channel Subscription Error:', err);
                Alert.alert('Chat Error', 'Failed to connect to chat channel. Please try again.');
            }
        };

        setupChannel();

        // Cleanup function
        return () => {
            if (channelRef.current) {
                console.log('🧹 Cleaning up channel on unmount/effect change');
                channelRef.current.unbind('NewMessage');
            }
        };
    }, [sessionId, userId]);

    // Send Message
    const sendMessage = async () => {
        if (!message.trim() || !userId || !token) {
            Alert.alert('Error', 'Cannot send empty message');
            return;
        }

        const payload = {
            message: message.trim(),
            receiver_id: receiverId,
            ...(sessionId && { session_id: sessionId }),
        };

        try {
            console.log('📤 Sending message...', payload);

            const res = await fetch(`${API_BASE_URL}customer/send-message`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            const result = await res.json();
            console.log('📥 Send message response:', result);

            if (res.ok) {
                // Set session ID if this is the first message
                if (result.session_id && !sessionId) {
                    console.log('🆕 New Session Created:', result.session_id);
                    setSessionId(result.session_id);
                }

                // Optimistic UI update
                setMessages((prev) => [
                    ...prev,
                    { id: Date.now().toString(), text: message.trim(), sender: 'user' },
                ]);

                setMessage('');
                setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
            } else {
                Alert.alert('Error', result.message || 'Failed to send message');
            }
        } catch (error) {
            console.error('❌ Send Message Error:', error);
            Alert.alert('Network Error', 'Failed to send message. Please check your connection.');
        }
    };

    const renderItem = ({ item }) => (
        <View
            style={[
                tailwind`m-1 px-4 py-3 rounded-xl max-w-[75%]`,
                item.sender === 'user'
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
                colors={['#114567', '#001A3D']}
                style={[tailwind`flex-1 pt-15`, styles.gradient]}
            >
                {/* Header */}
                <View style={tailwind`ml-5 mr-5 flex-row justify-between items-center mb-4`}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Feather
                            name={language === 'ar' ? 'arrow-right' : 'arrow-left'}
                            size={24}
                            color="white"
                            style={[tailwind`p-2 rounded-md`, { backgroundColor: '#557890' }]}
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
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                    <View style={[styles.inputContainer, { bottom: keyboardStatus ? 10 : 80 }]}>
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
    userMessage: { backgroundColor: '#0E6AAD' },
    otherMessage: { backgroundColor: '#1E2F45' },
    inputContainer: {
        position: 'absolute',
        left: 10,
        right: 10,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#041F37',
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: '#0E6AAD',
    },
    input: {
        flex: 1,
        color: 'white',
        paddingHorizontal: 10,
        maxHeight: 100,
    },
    sendButton: {
        backgroundColor: '#0E6AAD',
        padding: 10,
        borderRadius: 10,
    },
});