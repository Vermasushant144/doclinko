import React, { useState, useEffect } from 'react';
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaGraduationCap, FaBriefcase, FaSave, FaTimes, FaCamera, FaUsers, FaUserPlus, FaFileAlt } from 'react-icons/fa';
import './EditProfile.css';

const EditProfile = ({ user, setUser, closeModal }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    medicalSchool: '',
    specialization: '',
    bio: '',
    profilePicture: ''
  });

  const [stats, setStats] = useState({
    connections: 0,
    sentRequests: 0,
    posts: 0,
    blogPosts: 0
  });

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || '',
        medicalSchool: user.medicalSchool || '',
        specialization: user.specialization || '',
        bio: user.bio || '',
        profilePicture: user.profilePicture || ''
      });

      setStats({
        connections: user.connections || 0,
        sentRequests: user.sentRequests || 0,
        posts: user.posts || 0,
        blogPosts: user.blogPosts || 0
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData(prev => ({
          ...prev,
          profilePicture: e.target.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    setMessage('');

    try {
      // API call to save user data to MongoDB
      const response = await fetch(`http://localhost:8000/profile/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          ...stats
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      const data = await response.json();
      const updatedUser = data.user;

      // Update local storage
      localStorage.setItem('mc_user', JSON.stringify(updatedUser));
      
      // Update user state
      setUser(updatedUser);
      
      setMessage('Profile updated successfully!');
      
      // Close modal after 2 seconds
      setTimeout(() => {
        closeModal();
      }, 2000);

    } catch (error) {
      console.error('Profile update error:', error);
      setMessage('Error updating profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="edit-profile-overlay" onClick={closeModal}>
      <div className="edit-profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Profile</h2>
          <button className="close-btn" onClick={closeModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-content">
          {/* Profile Picture Section */}
          <div className="profile-picture-section">
            <div className="profile-pic-container">
              {formData.profilePicture ? (
                <img src={formData.profilePicture} alt="Profile" className="profile-pic" />
              ) : (
                <div className="profile-pic-placeholder">
                  <FaUser />
                </div>
              )}
              <label className="camera-btn" htmlFor="profile-pic-upload">
                <FaCamera />
              </label>
              <input
                type="file"
                id="profile-pic-upload"
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: 'none' }}
              />
            </div>
          </div>

          {/* Stats Section */}
          <div className="stats-section">
            <h3>Your Statistics</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <FaUsers className="stat-icon" />
                <div className="stat-content">
                  <span className="stat-number">{stats.connections}</span>
                  <span className="stat-label">Connections</span>
                </div>
              </div>
              <div className="stat-item">
                <FaUserPlus className="stat-icon" />
                <div className="stat-content">
                  <span className="stat-number">{stats.sentRequests}</span>
                  <span className="stat-label">Sent Requests</span>
                </div>
              </div>
              <div className="stat-item">
                <FaFileAlt className="stat-icon" />
                <div className="stat-content">
                  <span className="stat-number">{stats.posts}</span>
                  <span className="stat-label">Posts</span>
                </div>
              </div>
              <div className="stat-item">
                <FaBriefcase className="stat-icon" />
                <div className="stat-content">
                  <span className="stat-number">{stats.blogPosts}</span>
                  <span className="stat-label">Blog Posts</span>
                </div>
              </div>
            </div>
          </div>

          {/* Form Section */}
          <div className="form-section">
            <h3>Personal Information</h3>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="name">
                  <FaUser className="input-icon" />
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  <FaEnvelope className="input-icon" />
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">
                  <FaPhone className="input-icon" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Enter your phone number"
                />
              </div>

              <div className="form-group">
                <label htmlFor="location">
                  <FaMapMarkerAlt className="input-icon" />
                  Location
                </label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="Enter your location"
                />
              </div>

              <div className="form-group">
                <label htmlFor="medicalSchool">
                  <FaGraduationCap className="input-icon" />
                  Medical School
                </label>
                <input
                  type="text"
                  id="medicalSchool"
                  name="medicalSchool"
                  value={formData.medicalSchool}
                  onChange={handleInputChange}
                  placeholder="Enter your medical school"
                />
              </div>

              <div className="form-group">
                <label htmlFor="specialization">
                  <FaBriefcase className="input-icon" />
                  Specialization
                </label>
                <input
                  type="text"
                  id="specialization"
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleInputChange}
                  placeholder="Enter your specialization"
                />
              </div>
            </div>

            <div className="form-group full-width">
              <label htmlFor="bio">Bio</label>
              <textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                placeholder="Tell us about yourself..."
                rows="4"
              ></textarea>
            </div>
          </div>

          {message && (
            <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          <div className="modal-actions">
            <button className="cancel-btn" onClick={closeModal}>
              Cancel
            </button>
            <button 
              className="save-btn" 
              onClick={handleSave}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="spinner"></div>
                  Saving...
                </>
              ) : (
                <>
                  <FaSave />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


export default EditProfile;
