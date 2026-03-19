import React, { useState, useEffect, useRef } from 'react';
import '../styles/CoffeeChatbot.css';
import axios from 'axios';
import chatbotAvatar from '../assets/chatbot-avatar.png';

const CoffeeChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Welcome to Coffee Corner! ☕ I'm your personal Coffee assistant. How can I make your day better?", sender: 'bot' }
    ]);
    const [inputText, setInputText] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [currentlySpeakingText, setCurrentlySpeakingText] = useState(null);
    
    const messagesEndRef = useRef(null);
    const recognition = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Initialize Web Speech API
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognition.current = new SpeechRecognition();
            recognition.current.continuous = false;
            recognition.current.interimResults = false;
            recognition.current.lang = 'en-US';

            recognition.current.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setInputText(transcript);
                handleSend(transcript);
                setIsListening(false);
            };

            recognition.current.onerror = (event) => {
                console.error('Speech recognition error', event.error);
                setIsListening(false);
            };

            recognition.current.onend = () => {
                setIsListening(false);
            };
        }
    }, []);

    const handleSend = async (text = inputText) => {
        if (!text.trim()) return;

        const newMessages = [...messages, { text, sender: 'user' }];
        setMessages(newMessages);
        setInputText('');

        try {
            const res = await axios.post('http://localhost:5000/api/ai/chat', { message: text });
            const botResponse = res.data.response;
            setMessages([...newMessages, { text: botResponse, sender: 'bot' }]);
            speak(botResponse);
        } catch (error) {
            console.error('Error sending message:', error);
            setMessages([...newMessages, { text: "Sorry, I'm having trouble connecting to my coffee beans right now. ☕", sender: 'bot' }]);
        }
    };

    const toggleListening = () => {
        if (isListening) {
            recognition.current.stop();
        } else {
            recognition.current.start();
            setIsListening(true);
        }
    };

    const speak = (text) => {
        if ('speechSynthesis' in window) {
            if (window.speechSynthesis.speaking && currentlySpeakingText === text) {
                window.speechSynthesis.cancel();
                setCurrentlySpeakingText(null);
                setIsSpeaking(false);
                return;
            }

            window.speechSynthesis.cancel(); // Stop any current speech
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.onstart = () => {
                setIsSpeaking(true);
                setCurrentlySpeakingText(text);
            };
            utterance.onend = () => {
                setIsSpeaking(false);
                setCurrentlySpeakingText(null);
            };
            utterance.onerror = () => {
                setIsSpeaking(false);
                setCurrentlySpeakingText(null);
            };
            window.speechSynthesis.speak(utterance);
        }
    };

    return (
        <div className="chatbot-container">
            {!isOpen && (
                <button className="chatbot-toggle" onClick={() => setIsOpen(true)}>
                    <img src={chatbotAvatar} alt="Coffee Chatbot" className="toggle-avatar-img" />
                </button>
            )}

            {isOpen && (
                <div className="chat-window">
                    <div className="chat-header">
                        <h3>Coffee Chatbot</h3>
                        <button className="close-btn" onClick={() => setIsOpen(false)}>×</button>
                    </div>

                    <div className="chat-messages">
                        {messages.map((msg, index) => (
                            <div key={index} className={`message ${msg.sender}`}>
                                {msg.sender === 'bot' && (
                                    <img src={chatbotAvatar} alt="Bot" className="bot-avatar-img" />
                                )}
                                <div className="message-content">
                                    {msg.text}
                                    {msg.sender === 'bot' && (
                                        <div 
                                            className={`tts-btn ${currentlySpeakingText === msg.text ? 'speaking' : ''}`} 
                                            onClick={() => speak(msg.text)}
                                        >
                                            {currentlySpeakingText === msg.text ? '⏹ Stop' : '🔊 Listen'}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="chat-input-area">
                        <input
                            type="text"
                            className="chat-input"
                            placeholder="Ask me anything..."
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        />
                        <button 
                            className={`icon-btn ${isListening ? 'active' : ''}`} 
                            onClick={toggleListening}
                            title="Voice Input"
                        >
                            🎤
                        </button>
                        <button className="icon-btn" onClick={() => handleSend()}>
                            ➤
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CoffeeChatbot;
