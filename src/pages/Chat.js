import React, { useState, useEffect, useRef } from 'react';
import { FaArrowLeft, FaPaperPlane, FaUser, FaClock } from 'react-icons/fa';
import './Chat.css';

const Chat = ({ user, setCurrentPage }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [connectedUsers, setConnectedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load connected users and messages on component mount
  useEffect(() => {
    if (user?.id) {
      loadConnectedUsers();
      loadMessages();
    }
  }, [user?.id]);

  // Auto-cleanup messages older than 24 hours
  useEffect(() => {
    const cleanupInterval = setInterval(() => {
      const now = new Date();
      setMessages(prev => prev.filter(msg => {
        const messageTime = new Date(msg.timestamp);
        const hoursDiff = (now - messageTime) / (1000 * 60 * 60);
        return hoursDiff < 24;
      }));
    }, 60000); // Check every minute

    return () => clearInterval(cleanupInterval);
  }, []);

  const loadConnectedUsers = async () => {
    try {
      const response = await fetch(`http://localhost:8000/connections/${user.id}`);
      if (response.ok) {
        const data = await response.json();
        setConnectedUsers(data.connections || []);
      }
    } catch (error) {
      console.error('Error loading connected users:', error);
    }
  };

  const loadMessages = async () => {
    try {
      const response = await fetch(`http://localhost:8000/chat/messages/${user.id}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    const message = {
      id: Date.now(),
      from: user.id,
      to: selectedUser.id,
      content: newMessage.trim(),
      timestamp: new Date().toISOString(),
      senderName: user.name,
      receiverName: selectedUser.name
    };

    try {
      const response = await fetch('http://localhost:8000/chat/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      });

      if (response.ok) {
        setMessages(prev => [...prev, message]);
        setNewMessage('');
      } else {
        alert('Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return 'Today';
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const getMessagesForUser = (userId) => {
    return messages.filter(msg => 
      (msg.from === user.id && msg.to === userId) || 
      (msg.from === userId && msg.to === user.id)
    );
  };

  const getLastMessage = (userId) => {
    const userMessages = getMessagesForUser(userId);
    return userMessages[userMessages.length - 1];
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <button 
          className="back-btn" 
          onClick={() => setCurrentPage('dashboard')}
        >
          <FaArrowLeft />
        </button>
        <h2>Messages</h2>
      </div>

      <div className="chat-layout">
        {/* Users List */}
        <div className="users-list">
          <h3>Connections</h3>
          {connectedUsers.length === 0 ? (
            <div className="no-connections">
              <p>No connections yet. Connect with other users to start chatting!</p>
            </div>
          ) : (
            <div className="users">
              {connectedUsers.map(connectedUser => {
                const lastMessage = getLastMessage(connectedUser.id);
                return (
                  <div
                    key={connectedUser.id}
                    className={`user-item ${selectedUser?.id === connectedUser.id ? 'selected' : ''}`}
                    onClick={() => setSelectedUser(connectedUser)}
                  >
                    <div className="user-avatar">
                      {connectedUser.profilePicture ? (
                        <img src={connectedUser.profilePicture} alt={connectedUser.name} />
                      ) : (
                        <FaUser />
                      )}
                    </div>
                    <div className="user-info">
                      <h4>{connectedUser.name}</h4>
                      <p className="user-specialization">{connectedUser.specialization || 'Medical Professional'}</p>
                      {lastMessage && (
                        <p className="last-message">
                          {lastMessage.content.length > 30 
                            ? lastMessage.content.substring(0, 30) + '...' 
                            : lastMessage.content
                          }
                        </p>
                      )}
                    </div>
                    {lastMessage && (
                      <div className="message-time">
                        {formatTime(lastMessage.timestamp)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Chat Area */}
        <div className="chat-area">
          {selectedUser ? (
            <>
              <div className="chat-header-user">
                <div className="user-avatar">
                  {selectedUser.profilePicture ? (
                    <img src={selectedUser.profilePicture} alt={selectedUser.name} />
                  ) : (
                    <FaUser />
                  )}
                </div>
                <div className="user-details">
                  <h3>{selectedUser.name}</h3>
                  <p>{selectedUser.specialization || 'Medical Professional'}</p>
                </div>
                <div className="chat-info">
                  <FaClock />
                  <span>Messages auto-delete after 24 hours</span>
                </div>
              </div>

              <div className="messages-container">
                {getMessagesForUser(selectedUser.id).map((message, index) => {
                  const isOwn = message.from === user.id;
                  const prevMessage = getMessagesForUser(selectedUser.id)[index - 1];
                  const showDate = !prevMessage || 
                    formatDate(prevMessage.timestamp) !== formatDate(message.timestamp);
                  
                  return (
                    <div key={message.id}>
                      {showDate && (
                        <div className="date-divider">
                          {formatDate(message.timestamp)}
                        </div>
                      )}
                      <div className={`message ${isOwn ? 'own' : 'other'}`}>
                        <div className="message-content">
                          {message.content}
                        </div>
                        <div className="message-time">
                          {formatTime(message.timestamp)}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <form className="message-input" onSubmit={sendMessage}>
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button type="submit" disabled={!newMessage.trim()}>
                  <FaPaperPlane />
                </button>
              </form>
            </>
          ) : (
            <div className="no-selection">
              <FaUser className="no-selection-icon" />
              <h3>Select a connection to start chatting</h3>
              <p>Choose someone from your connections to begin a conversation</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
