import React, { useState, useEffect } from "react";
import "../index.css";
import { FaBell, FaEdit } from "react-icons/fa";
import Notifications from "./Notifications";

const Navbar = ({ openLogin, openSignup, user, setUser, currentPage, setCurrentPage, openEditProfile }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);

  const handleNavigation = (page) => {
    setCurrentPage(page);
    setMenuOpen(false);
  };

  const handleMobileAction = (action) => {
    action();
    setMenuOpen(false);
  };

  // Fetch unread notification count when user changes
  useEffect(() => {
    const fetchNotificationCount = async () => {
      if (user && user.id) {
        try {
          const [connRes, actRes] = await Promise.all([
            fetch(`http://localhost:8000/connection/requests/${user.id}`),
            fetch(`http://localhost:8000/notifications/${user.id}`)
          ]);
          let count = 0;
          if (connRes.ok) {
            const data = await connRes.json();
            count += (data.requests || []).length; // pending requests treated as unread
          }
          if (actRes.ok) {
            const data = await actRes.json();
            count += (data.notifications || []).filter(n => !n.read).length;
          }
          setNotificationCount(count);
        } catch (error) {
          console.error('Fetch notification count error:', error);
        }
      } else {
        setNotificationCount(0);
      }
    };

    fetchNotificationCount();
  }, [user?.id, isNotificationsOpen]);

  // Light polling to keep badge fresh
  useEffect(() => {
    if (!user?.id) return;
    const id = setInterval(async () => {
      try {
        const [connRes, actRes] = await Promise.all([
          fetch(`http://localhost:8000/connection/requests/${user.id}`),
          fetch(`http://localhost:8000/notifications/${user.id}`)
        ]);
        let count = 0;
        if (connRes.ok) {
          const data = await connRes.json();
          count += (data.requests || []).length;
        }
        if (actRes.ok) {
          const data = await actRes.json();
          count += (data.notifications || []).filter(n => !n.read).length;
        }
        setNotificationCount(count);
      } catch (_) {}
    }, 10000);
    return () => clearInterval(id);
  }, [user?.id]);

  const logoSrc = `${process.env.PUBLIC_URL}/DocLinko%20Logo%20with%20Stethoscope%20Icon.png`;

  return (
    <nav className="navbar">
      <div 
        className="logo"
        onClick={() => handleNavigation('home')}
        style={{
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <img 
          src={logoSrc}
          alt="DocLinko"
          className="logo-img"
          style={{ height: '36px', width: '36px', objectFit: 'contain', borderRadius: '6px' }}
        />
        <span>DocLinko</span>
      </div>

      <div className="links">
        <a href="#home" onClick={() => handleNavigation('home')}>Home</a>
        <a href="#" onClick={() => handleNavigation('about')}>About</a>
        <a href="#" onClick={() => handleNavigation('blog')}>Blog</a>
        <a href="#" onClick={() => handleNavigation('contact')}>Contact</a>
      </div>

      <div className="buttons">
        {!user ? (
          <>
            <button className="login-btn" onClick={openLogin}>Log In</button>
            <button className="signup-btn" onClick={openSignup}>Sign Up</button>
          </>
        ) : (
          <>
          <div className="navbar-right">
                    {/* <input
                      type="text"
                      placeholder="Search for topics, people, or posts..."
                      className="search-bar"
                    /> */}
                    <div className="notification-container">
                      <FaBell 
                        className="icon notification-icon" 
                        onClick={() => setIsNotificationsOpen(true)}
                      />
                      {notificationCount > 0 && (
                        <span className="notification-badge">{notificationCount}</span>
                      )}
                    </div>
                    {/* <FaUser className="icon" /> */}
                    <button className="edit-profile-btn" onClick={openEditProfile}>
                      <FaEdit className="icon" />
                      Edit Profile
                    </button>
                  </div>
            <span className="welcome-text">Welcome, {user.name}</span>
            <button className="logout-btn" onClick={() => setUser(null)}>Logout</button>
          </>
        )}
      </div>

      <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
        ☰
      </div>

      {menuOpen && (
        <div className="mobile-menu">
          <a href="#home" onClick={() => handleNavigation('home')}>Home</a>
          <a href="#" onClick={() => handleNavigation('about')}>About</a>
          <a href="#" onClick={() => handleNavigation('blog')}>Blog</a>
          <a href="#" onClick={() => handleNavigation('contact')}>Contact</a>
          {!user ? (
            <>
              <button className="login-btn" onClick={() => handleMobileAction(openLogin)}>Log In</button>
              <button className="signup-btn" onClick={() => handleMobileAction(openSignup)}>Sign Up</button>
            </>
          ) : (
            <>
              <button className="edit-profile-btn" onClick={() => handleMobileAction(openEditProfile)}>
                <FaEdit className="icon" />
                Edit Profile
              </button>
              <span className="welcome-text">Welcome, {user.name}</span>
              <button className="logout-btn" onClick={() => handleMobileAction(() => setUser(null))}>Logout</button>
            </>
          )}
        </div>
      )}

      {/* Notifications Modal */}
      {user && (
        <Notifications 
          isOpen={isNotificationsOpen} 
          onClose={() => setIsNotificationsOpen(false)} 
          userId={user.id}
        />
      )}
    </nav>
  );
};

export default Navbar;
