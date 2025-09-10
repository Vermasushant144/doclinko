import React, { useState, useEffect } from 'react';
import { FaBell, FaUser, FaCheck, FaTimes, FaUserPlus, FaTimes as FaClose } from 'react-icons/fa';
import './Notifications.css';

const Notifications = ({ isOpen, onClose, userId }) => {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState({});

  useEffect(() => {
    if (isOpen && userId) {
      fetchNotifications();
    }
  }, [isOpen, userId]);

  useEffect(() => {
    if (!isOpen || !userId) return;
    // Mark as read when modal opens
    const markRead = async () => {
      try {
        await fetch(`http://localhost:8000/notifications/${userId}/mark-read`, { method: 'POST' });
      } catch (e) {
        console.error('Mark notifications read failed', e);
      }
    };
    markRead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, userId]);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      // Fetch both connection requests and activity notifications
      const [connRes, actRes] = await Promise.all([
        fetch(`http://localhost:8000/connection/requests/${userId}`),
        fetch(`http://localhost:8000/notifications/${userId}`)
      ]);

      const items = [];
      if (connRes.ok) {
        const conn = await connRes.json();
        (conn.requests || []).forEach(r => items.push({
          id: `conn_${r.id}`,
          type: 'connection',
          from: r.from,
          createdAt: r.createdAt,
          message: `${r.from.name} wants to connect with you`,
          rawId: r.id
        }));
      }
      if (actRes.ok) {
        const act = await actRes.json();
        (act.notifications || []).forEach(n => items.push({
          id: `act_${n.id}`,
          type: n.type,
          from: n.from,
          createdAt: n.createdAt,
          message: n.message,
          blog: n.blog || null,
          post: n.post || null
        }));
      }
      // Sort by createdAt desc
      items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setNotifications(items);
    } catch (error) {
      console.error('Fetch notifications error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = async (requestId) => {
    setIsProcessing(prev => ({ ...prev, [requestId]: 'accepting' }));
    try {
      const response = await fetch('http://localhost:8000/connection/accept', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requestId,
          userId
        }),
      });

      if (response.ok) {
        // Remove the notification from the list
        setNotifications(prev => prev.filter(notif => notif.id !== requestId));
        alert('Connection request accepted!');
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to accept connection request');
      }
    } catch (error) {
      console.error('Accept connection error:', error);
      alert('Failed to accept connection request');
    } finally {
      setIsProcessing(prev => ({ ...prev, [requestId]: false }));
    }
  };

  const handleReject = async (requestId) => {
    setIsProcessing(prev => ({ ...prev, [requestId]: 'rejecting' }));
    try {
      const response = await fetch('http://localhost:8000/connection/reject', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requestId,
          userId
        }),
      });

      if (response.ok) {
        // Remove the notification from the list
        setNotifications(prev => prev.filter(notif => notif.id !== requestId));
        alert('Connection request rejected');
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to reject connection request');
      }
    } catch (error) {
      console.error('Reject connection error:', error);
      alert('Failed to reject connection request');
    } finally {
      setIsProcessing(prev => ({ ...prev, [requestId]: false }));
    }
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const notificationTime = new Date(date);
    const diffInMinutes = Math.floor((now - notificationTime) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  if (!isOpen) return null;

  return (
    <div className="notifications-overlay" onClick={onClose}>
      <div className="notifications-modal" onClick={(e) => e.stopPropagation()}>
        <div className="notifications-header">
          <h3>
            <FaBell className="header-icon" />
            Notifications
            {notifications.length > 0 && (
              <span className="notification-count">{notifications.length}</span>
            )}
          </h3>
          <button className="close-btn" onClick={onClose}>
            <FaClose />
          </button>
        </div>

        <div className="notifications-content">
          {/* Mark as read button removed as requested; notifications are marked read automatically on open */}
          {isLoading && (
            <div className="notifications-loading">
              <div className="spinner"></div>
              <span>Loading notifications...</span>
            </div>
          )}

          {!isLoading && notifications.length === 0 && (
            <div className="no-notifications">
              <FaBell className="no-notifications-icon" />
              <p>No new notifications</p>
            </div>
          )}

          {!isLoading && notifications.map(notification => (
            <div key={notification.id} className="notification-item">
              <div className="notification-avatar">
                {notification.from && notification.from.profilePicture ? (
                  <img src={notification.from.profilePicture} alt={notification.from.name || 'User'} />
                ) : (
                  <FaUser />
                )}
              </div>
              
              <div className="notification-content">
                <div className="notification-text">
                  <p className="notification-message">{notification.message}</p>
                  {notification.from && notification.from.specialization && (
                    <p className="notification-details">
                      {notification.from.specialization}
                    </p>
                  )}
                  <p className="notification-time">
                    {formatTimeAgo(notification.createdAt)}
                  </p>
                </div>
                
                <div className="notification-actions">
                  {notification.type === 'connection' && (
                    <>
                      <button
                        className="accept-btn"
                        onClick={() => handleAccept(notification.rawId)}
                        disabled={isProcessing[notification.id]}
                      >
                        {isProcessing[notification.id] === 'accepting' ? (
                          <>
                            <div className="spinner small"></div>
                            Accepting...
                          </>
                        ) : (
                          <>
                            <FaCheck />
                            Accept
                          </>
                        )}
                      </button>
                      
                      <button
                        className="reject-btn"
                        onClick={() => handleReject(notification.rawId)}
                        disabled={isProcessing[notification.id]}
                      >
                        {isProcessing[notification.id] === 'rejecting' ? (
                          <>
                            <div className="spinner small"></div>
                            Rejecting...
                          </>
                        ) : (
                          <>
                            <FaTimes />
                            Reject
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Notifications;
