import React, { useState, useEffect } from 'react';
import { FaSearch, FaUser, FaMapMarkerAlt, FaBriefcase, FaUserPlus, FaTimes } from 'react-icons/fa';
import './UserSearch.css';

const UserSearch = ({ isOpen, onClose, currentUserId }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isConnecting, setIsConnecting] = useState({});

  useEffect(() => {
    if (searchQuery.trim().length > 2) {
      searchUsers();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const searchUsers = async () => {
    setIsSearching(true);
    try {
      const response = await fetch(`http://localhost:8000/search/users?q=${encodeURIComponent(searchQuery)}&currentUserId=${currentUserId}`);
      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.users);
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleConnect = async (userId) => {
    setIsConnecting(prev => ({ ...prev, [userId]: true }));
    try {
      const response = await fetch('http://localhost:8000/connection/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fromUserId: currentUserId,
          toUserId: userId
        }),
      });

      if (response.ok) {
        alert('Connection request sent successfully!');
        // Remove the user from search results
        setSearchResults(prev => prev.filter(user => user.id !== userId));
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to send connection request');
      }
    } catch (error) {
      console.error('Connection error:', error);
      alert('Failed to send connection request');
    } finally {
      setIsConnecting(prev => ({ ...prev, [userId]: false }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="user-search-overlay" onClick={onClose}>
      <div className="user-search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="search-header">
          <h3>Search Users</h3>
          <button className="close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <div className="search-input-container">
          <div className="search-input-wrapper">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        <div className="search-results">
          {isSearching && (
            <div className="search-loading">
              <div className="spinner"></div>
              <span>Searching...</span>
            </div>
          )}

          {!isSearching && searchQuery.trim().length <= 2 && (
            <div className="search-placeholder">
              <FaSearch className="placeholder-icon" />
              <p>Type at least 3 characters to search</p>
            </div>
          )}

          {!isSearching && searchQuery.trim().length > 2 && searchResults.length === 0 && (
            <div className="search-no-results">
              <FaUser className="no-results-icon" />
              <p>No users found</p>
            </div>
          )}

          {searchResults.map(user => (
            <div key={user.id} className="search-result-item">
              <div className="user-info">
                <div className="user-avatar">
                  {user.profilePicture ? (
                    <img src={user.profilePicture} alt={user.name} />
                  ) : (
                    <FaUser />
                  )}
                </div>
                <div className="user-details">
                  <h4 className="user-name">{user.name}</h4>
                  {user.specialization && (
                    <p className="user-specialization">
                      <FaBriefcase className="detail-icon" />
                      {user.specialization}
                    </p>
                  )}
                  {user.location && (
                    <p className="user-location">
                      <FaMapMarkerAlt className="detail-icon" />
                      {user.location}
                    </p>
                  )}
                  <p className="user-connections">{user.connections} connections</p>
                </div>
              </div>
              <button
                className="connect-btn"
                onClick={() => handleConnect(user.id)}
                disabled={isConnecting[user.id]}
              >
                {isConnecting[user.id] ? (
                  <>
                    <div className="spinner small"></div>
                    Connecting...
                  </>
                ) : (
                  <>
                    <FaUserPlus />
                    Connect
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserSearch;
