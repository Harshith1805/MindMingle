import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { getRooms, getRoom, setAnonId, addMessage, clearCurrentRoom } from '../../features/peerSupport/peerSupportSlice';
import Card from '../../components/Common/Card';
import Button from '../../components/Common/Button';
import './PeerSupportPage.css';

const PeerSupportPage = () => {
    const dispatch = useDispatch();
    const { rooms, currentRoom, messages, anonId, isLoading } = useSelector((state) => state.peerSupport);

    const [socket, setSocket] = useState(null);
    const [messageText, setMessageText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [typingUsers, setTypingUsers] = useState([]);
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    useEffect(() => {
        dispatch(getRooms());

        // Initialize socket connection
        const newSocket = io('http://localhost:5000', {
            transports: ['websocket']
        });

        newSocket.on('connect', () => {
            console.log('Connected to socket server');
        });

        newSocket.on('anonId', (id) => {
            dispatch(setAnonId(id));
        });

        newSocket.on('newMessage', (message) => {
            dispatch(addMessage(message));
        });

        newSocket.on('userJoined', (data) => {
            dispatch(addMessage({
                _id: Date.now(),
                anonId: 'System',
                text: data.message,
                timestamp: new Date().toISOString(),
                isSystem: true
            }));
        });

        newSocket.on('userLeft', (data) => {
            dispatch(addMessage({
                _id: Date.now(),
                anonId: 'System',
                text: data.message,
                timestamp: new Date().toISOString(),
                isSystem: true
            }));
        });

        newSocket.on('userTyping', (userId) => {
            setTypingUsers((prev) => [...new Set([...prev, userId])]);
        });

        newSocket.on('userStoppedTyping', (userId) => {
            setTypingUsers((prev) => prev.filter(u => u !== userId));
        });

        setSocket(newSocket);

        return () => {
            if (currentRoom) {
                newSocket.emit('leaveRoom', currentRoom._id);
            }
            newSocket.disconnect();
        };
    }, [dispatch]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleJoinRoom = (roomId) => {
        if (currentRoom) {
            socket.emit('leaveRoom', currentRoom._id);
        }
        dispatch(getRoom(roomId)).then(() => {
            socket.emit('joinRoom', roomId);
        });
    };

    const handleLeaveRoom = () => {
        if (currentRoom && socket) {
            socket.emit('leaveRoom', currentRoom._id);
        }
        dispatch(clearCurrentRoom());
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!messageText.trim() || !currentRoom) return;

        socket.emit('sendMessage', {
            roomId: currentRoom._id,
            text: messageText.trim()
        });

        setMessageText('');
        socket.emit('stopTyping', currentRoom._id);
    };

    const handleTyping = (e) => {
        setMessageText(e.target.value);

        if (!isTyping && currentRoom) {
            setIsTyping(true);
            socket.emit('typing', currentRoom._id);
        }

        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
            if (currentRoom) {
                socket.emit('stopTyping', currentRoom._id);
            }
        }, 1000);
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    };

    const getTopicEmoji = (topic) => {
        const emojis = {
            'anxiety': '😰',
            'depression': '💙',
            'stress': '😫',
            'relationships': '❤️',
            'work-life': '⚖️',
            'general': '💬',
            'grief': '🕊️',
            'self-care': '🌸'
        };
        return emojis[topic] || '💬';
    };

    return (
        <div className="peer-support-page">
            <header className="page-header">
                <div>
                    <h1>Peer Support</h1>
                    <p>Connect anonymously with others who understand</p>
                </div>
                {anonId && (
                    <div className="anon-badge">
                        Your anonymous ID: <strong>{anonId}</strong>
                    </div>
                )}
            </header>

            <div className="peer-content">
                {/* Room List */}
                <div className="rooms-sidebar">
                    <h2>Support Rooms</h2>
                    {isLoading ? (
                        <div className="loading-state">Loading rooms...</div>
                    ) : (
                        <div className="rooms-list">
                            {rooms.map((room) => (
                                <Card
                                    key={room._id}
                                    className={`room-card ${currentRoom?._id === room._id ? 'active' : ''}`}
                                    onClick={() => handleJoinRoom(room._id)}
                                    hoverable
                                >
                                    <div className="room-icon">{getTopicEmoji(room.topic)}</div>
                                    <div className="room-info">
                                        <h3>{room.name}</h3>
                                        <p>{room.description}</p>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                {/* Chat Area */}
                <div className="chat-area">
                    {currentRoom ? (
                        <>
                            <div className="chat-header">
                                <div>
                                    <h2>{getTopicEmoji(currentRoom.topic)} {currentRoom.name}</h2>
                                    <p>{currentRoom.description}</p>
                                </div>
                                <Button variant="outline" size="small" onClick={handleLeaveRoom}>
                                    Leave Room
                                </Button>
                            </div>

                            <div className="messages-container">
                                {messages.map((message) => (
                                    <div
                                        key={message._id}
                                        className={`message ${message.anonId === anonId ? 'own' : ''} ${message.isSystem ? 'system' : ''}`}
                                    >
                                        {!message.isSystem && (
                                            <span className="message-sender">{message.anonId}</span>
                                        )}
                                        <p className="message-text">{message.text}</p>
                                        <span className="message-time">{formatTime(message.timestamp)}</span>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>

                            {typingUsers.length > 0 && (
                                <div className="typing-indicator">
                                    {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
                                </div>
                            )}

                            <form className="message-form" onSubmit={handleSendMessage}>
                                <input
                                    type="text"
                                    value={messageText}
                                    onChange={handleTyping}
                                    placeholder="Type a message..."
                                    className="message-input"
                                    maxLength={1000}
                                />
                                <Button type="submit" disabled={!messageText.trim()}>
                                    Send
                                </Button>
                            </form>
                        </>
                    ) : (
                        <div className="chat-empty">
                            <div className="chat-empty-icon">💬</div>
                            <h3>Select a room to join</h3>
                            <p>Choose a support room from the sidebar to start connecting with others.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PeerSupportPage;
