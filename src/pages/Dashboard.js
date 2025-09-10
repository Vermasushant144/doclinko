import React, { useState, useEffect } from "react";
import { FaBell, FaUser, FaSignOutAlt, FaEdit, FaHeart, FaComment, FaShare, FaBookmark, FaSearch, FaEllipsisH } from "react-icons/fa";
import UserSearch from "../components/UserSearch";
import "../index.css";
import "./Dash.css";

export default function MedConnect({ user, setUser, openEditProfile, setCurrentPage }) {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [openCommentFor, setOpenCommentFor] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});
  const [openMenuFor, setOpenMenuFor] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [editingContent, setEditingContent] = useState('');
  const [deletingPost, setDeletingPost] = useState(null);

  // Load posts from backend
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('http://localhost:8000/posts');
        if (res.ok) {
          const data = await res.json();
          setPosts(data.posts.map(p => ({
            id: p.id,
            content: p.content,
            image: p.image || '',
            author: p.authorName,
            authorRole: p.authorRole,
            timestamp: p.createdAt,
            likes: p.likes,
            comments: p.comments,
            shares: p.shares,
            liked: (p.likedBy || []).includes(user?.id),
            bookmarked: false,
            ownerId: p.authorId,
            commentList: p.commentList || []
          })));
        }
      } catch (e) { console.error('Load posts failed', e); }
    };
    load();
  }, [user?.id]);

  // Fetch profile data from MongoDB when user changes
  useEffect(() => {
    const fetchProfileData = async () => {
      if (user && user.id) {
        try {
          const response = await fetch(`http://localhost:8000/profile/${user.id}`);
          if (response.ok) {
            const data = await response.json();
            setProfileData(data.user);
            // Update user state with fresh data
            setUser(data.user);
          }
        } catch (error) {
          console.error('Error fetching profile data:', error);
        }
      }
    };

    fetchProfileData();
  }, [user?.id, setUser]);

  // Save posts to localStorage whenever posts change
  useEffect(() => {
    localStorage.setItem('mc_posts', JSON.stringify(posts));
  }, [posts]);

  const [newImage, setNewImage] = useState('');

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!newPost.trim()) return;

    setIsPosting(true);
    
    // Create new post
    const post = {
      id: Date.now(),
      content: newPost,
      author: user.name,
      authorRole: user.specialization || 'Medical Student',
      timestamp: new Date().toISOString(),
      likes: 0,
      comments: 0,
      shares: 0,
      liked: false,
      bookmarked: false,
      ownerId: user.id
    };

    // Persist via backend
    try {
      const res = await fetch('http://localhost:8000/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newPost, image: newImage, authorId: user.id, authorName: user.name, authorRole: user.specialization || 'Medical Student' })
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(prev => [{
          id: data.post.id,
          content: data.post.content,
          image: data.post.image || '',
          author: user.name,
          authorRole: user.specialization || 'Medical Student',
          timestamp: data.post.createdAt,
          likes: 0,
          comments: 0,
          shares: 0,
          liked: false,
          bookmarked: false,
          ownerId: user.id,
          commentList: []
        }, ...prev]);
      }
    } catch (e) { console.error('Create post failed', e); }
    
    // Clear input
    setNewPost('');
    setNewImage('');
    setIsPosting(false);
  };

  const handleLike = async (postId) => {
    try {
      const res = await fetch(`http://localhost:8000/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, userName: user.name })
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(prev => prev.map(post => post.id === postId ? { ...post, liked: data.liked, likes: data.likes } : post));
      }
    } catch (e) { console.error('Like post failed', e); }
  };

  const handleBookmark = (postId) => {
    setPosts(prev => prev.map(post => 
      post.id === postId 
        ? { ...post, bookmarked: !post.bookmarked }
        : post
    ));
  };

  const handleShare = (postId) => {
    const post = posts.find(p => p.id === postId);
    if (navigator.share) {
      navigator.share({
        title: `Post by ${post.author}`,
        text: post.content,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(post.content);
      alert('Post copied to clipboard!');
    }
    
    // Update share count
    setPosts(prev => prev.map(p => 
      p.id === postId 
        ? { ...p, shares: p.shares + 1 }
        : p
    ));
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const postTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - postTime) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const toggleCommentBox = (postId) => {
    setOpenCommentFor(prev => (prev === postId ? null : postId));
  };

  const addComment = async (postId) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;
    try {
      const res = await fetch(`http://localhost:8000/posts/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, userName: user.name, text })
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(prev => prev.map(post => post.id === postId ? { 
          ...post, 
          comments: data.comments,
          commentList: [...(post.commentList || []), data.comment]
        } : post));
        setCommentInputs(prev => ({ ...prev, [postId]: '' }));
      }
    } catch (e) { console.error('Add comment failed', e); }
  };

  const toggleMenu = (postId) => {
    setOpenMenuFor(prev => (prev === postId ? null : postId));
  };

  const openEditModal = (post) => {
    setEditingPost(post);
    setEditingContent(post.content);
    setOpenMenuFor(null);
  };

  const submitEditPost = async () => {
    const post = editingPost;
    if (!post) return;
    const content = editingContent.trim();
    if (!content) return;
    try {
      const res = await fetch(`http://localhost:8000/posts/${post.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, content })
      });
      if (res.ok) {
        setPosts(prev => prev.map(p => p.id === post.id ? { ...p, content } : p));
        setEditingPost(null);
      }
    } catch (e) { console.error('Edit post failed', e); }
  };

  const openDeleteModal = (post) => {
    setDeletingPost(post);
    setOpenMenuFor(null);
  };

  const confirmDeletePost = async () => {
    const post = deletingPost;
    if (!post) return;
    try {
      const res = await fetch(`http://localhost:8000/posts/${post.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      if (res.ok) {
        setPosts(prev => prev.filter(p => p.id !== post.id));
        setDeletingPost(null);
      }
    } catch (e) { console.error('Delete post failed', e); }
  };

  const canEditOrDelete = (post) => {
    return user && post.ownerId && post.ownerId === user.id;
  };

  return (
    <div className="app">
      {/* Main Layout */}
      <div className="main-layout">
        {/* Left Sidebar */}
        <div className="sidebar">
          <div className="profile">
            <div className="profile-pic">
              {(profileData?.profilePicture || user?.profilePicture) ? (
                <img src={profileData?.profilePicture || user?.profilePicture} alt="Profile" />
              ) : (
                <FaUser />
              )}
            </div>
            <h2 className="profile-name">{profileData?.name || user?.name || 'User'}</h2>
            <p className="profile-role">
              {profileData?.specialization || user?.specialization || 'Medical Professional'}
              {profileData?.location || user?.location ? `, ${profileData?.location || user?.location}` : ''}
            </p>
            {(profileData?.bio || user?.bio) && (
              <p className="profile-bio">{profileData?.bio || user?.bio}</p>
            )}

            <div className="stats">
              <div>
                <span className="stat-number">{profileData?.connections || user?.connections || 0}</span>
                <span>Connections</span>
              </div>
              <div>
                <span className="stat-number">{profileData?.posts || user?.posts || posts.length}</span>
                <span>Posts</span>
              </div>
              <div>
                <span className="stat-number">{profileData?.blogPosts || user?.blogPosts || 0}</span>
                <span>Blogs</span>
              </div>
            </div>

            <div className="profile-actions">
              <button className="search-btn" onClick={() => setIsSearchOpen(true)}>
                <FaSearch /> Search Users
              </button>
              <button className="edit-btn" onClick={openEditProfile}>
                <FaEdit /> Edit Profile
              </button>
            </div>
          </div>

          <div className="menu">
            {/* <p>Home</p> */}
            <p>
              <a href="https://forms.gle/your-google-form-id" target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: 'inherit' }}>
                Feedback
              </a>
            </p>
            {/* <p>Jobs</p> */}
            <p onClick={() => setCurrentPage('chat')} style={{cursor: 'pointer'}}>Messages</p>
            {/* <p>Events</p>
            <p>Research Papers</p>
            <p>Learning</p> */}
          </div>
        </div>

        {/* Feed Section */}
        <div className="feed">
          <div className="post-box">
            <form onSubmit={handlePostSubmit}>
              <input
                type="text"
                placeholder="Share a case study, research finding, or ask a question..."
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                disabled={isPosting}
              />
              <div style={{ marginTop: '8px' }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files && e.target.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setNewImage(reader.result);
                    reader.readAsDataURL(file);
                  }}
                />
              </div>
              {newImage && (
                <div style={{ marginTop: '8px' }}>
                  <img src={newImage} alt="preview" style={{ maxWidth: '100%', borderRadius: '8px' }} />
                </div>
              )}
              <div className="post-options">
                <span>Image</span>
                <span>Document</span>
                <span>Link</span>
                <span>Tag</span>
              </div>
              <button 
                type="submit" 
                className="post-btn"
                disabled={isPosting || !newPost.trim()}
              >
                {isPosting ? 'Posting...' : 'Post'}
              </button>
            </form>
          </div>

          {/* Posts */}
          {posts.length === 0 ? (
            <div className="post">
              <h3>Dr. Michael Chen</h3>
              <p className="post-sub">Neurosurgeon at Mayo Clinic • 2h ago</p>
              <p>
                Excited to share my latest research on minimally invasive techniques for
                treating cerebral aneurysms. Our team has developed a new approach that
                reduces recovery time by 40%.
              </p>
              <div className="post-image">[Research Visualization Image]</div>
              <div className="post-actions">
                <span>👍 124</span>
                <span>💬 36</span>
                <span>↗️ 18</span>
                <span>🔖 Save</span>
              </div>
            </div>
          ) : (
            posts.map(post => (
              <div key={post.id} className="post">
                <h3>{post.author}</h3>
                <p className="post-sub">{post.authorRole} • {formatTimeAgo(post.timestamp)}</p>
                <p>{post.content}</p>
                {post.image && (
                  <div className="post-image" style={{ marginTop: '8px' }}>
                    <img src={post.image} alt="post" style={{ maxWidth: '100%', borderRadius: '8px' }} />
                  </div>
                )}
                <div className="post-actions">
                  <button 
                    className={`action-btn ${post.liked ? 'liked' : ''}`}
                    onClick={() => handleLike(post.id)}
                  >
                    <FaHeart className="action-icon" />
                    {post.likes}
                  </button>
                  <button className="action-btn" onClick={() => toggleCommentBox(post.id)}>
                    <FaComment className="action-icon" />
                    {post.comments}
                  </button>
                  <button 
                    className="action-btn"
                    onClick={() => handleShare(post.id)}
                  >
                    <FaShare className="action-icon" />
                    {post.shares}
                  </button>
                  <button 
                    className={`action-btn ${post.bookmarked ? 'bookmarked' : ''}`}
                    onClick={() => handleBookmark(post.id)}
                  >
                    <FaBookmark className="action-icon" />
                  </button>
                  {canEditOrDelete(post) && (
                    <div style={{ position: 'relative' }}>
                      <button className="action-btn" title="More" onClick={() => toggleMenu(post.id)}>
                        <FaEllipsisH className="action-icon" />
                      </button>
                      {openMenuFor === post.id && (
                        <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setOpenMenuFor(null)}>
                          <div className="modal" style={{ background: '#fff', borderRadius: '10px', padding: '16px', width: '90%', maxWidth: '360px' }} onClick={(e) => e.stopPropagation()}>
                            <h4 style={{ marginTop: 0, marginBottom: '12px' }}>Post Options</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              <button style={{ padding: '10px 12px', borderRadius: '6px', border: '1px solid #ddd', background: '#f7f7f7', textAlign: 'left', cursor: 'pointer' }} onClick={() => { setOpenMenuFor(null); openEditModal(post); }}>Edit</button>
                              <button style={{ padding: '10px 12px', borderRadius: '6px', border: '1px solid #f1c0c0', background: '#ffecec', color: '#b00020', textAlign: 'left', cursor: 'pointer' }} onClick={() => { setOpenMenuFor(null); openDeleteModal(post); }}>Delete</button>
                            </div>
                            <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
                              <button onClick={() => setOpenMenuFor(null)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ddd', background: '#fff' }}>Close</button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {openCommentFor === post.id && post.commentList && post.commentList.length > 0 && (
                  <div className="comments-list" style={{ marginTop: '8px' }}>
                    {post.commentList.map(c => (
                      <div key={c.id} className="comment">
                        <div className="comment-author">{c.userName}</div>
                        <div className="comment-text">{c.text}</div>
                        <div className="comment-time">{new Date(c.createdAt).toLocaleString()}</div>
                      </div>
                    ))}
                  </div>
                )}
                {openCommentFor === post.id && (
                  <div className="comment-input" style={{ marginTop: '8px' }}>
                    <input
                      type="text"
                      placeholder="Write a comment..."
                      value={commentInputs[post.id] || ''}
                      onChange={(e) => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                      onKeyDown={(e) => e.key === 'Enter' && addComment(post.id)}
                    />
                    <button onClick={() => addComment(post.id)}>Post</button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Right Sidebar */}
        <div className="rightbar">
          <div className="card">
            <h3>Suggested Connections</h3>
            <div className="connection">
              <p>Dr. James Wilson</p>
              <button className="connect-btn">Connect</button>
            </div>
            <div className="connection">
              <p>Sophia Lee</p>
              <button className="connect-btn">Connect</button>
            </div>
            <div className="connection">
              <p>Dr. Amir Patel</p>
              <button className="connect-btn">Connect</button>
            </div>
          </div>

          <div className="card">
            <h3>Trending Topics</h3>
            <div className="topics">
              <span>#Cardiology</span>
              <span>#COVID-19</span>
              <span>#Neurology</span>
              <span>#Oncology</span>
              <span>#Pediatrics</span>
              <span>#Residency</span>
              <span>#Telemedicine</span>
            </div>
          </div>

          <div className="card">
            <h3>Upcoming Events</h3>
            <p>📅 Oct 15 - Medical Innovation Summit (Virtual)</p>
            <p>📅 Oct 23 - Cardiology Conference 2023 (Boston)</p>
            <p>📅 Nov 5 - Residency Application Workshop (Webinar)</p>
          </div>
        </div>
      </div>

      {/* User Search Modal */}
      <UserSearch 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
        currentUserId={user?.id}
      />
      {/* Edit Modal */}
      {editingPost && (
        <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setEditingPost(null)}>
          <div className="modal" style={{ background: '#fff', borderRadius: '10px', padding: '16px', width: '90%', maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Edit Post</h3>
            <textarea value={editingContent} onChange={(e) => setEditingContent(e.target.value)} rows={5} style={{ width: '100%', resize: 'vertical' }} />
            <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setEditingPost(null)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ddd', background: '#f7f7f7' }}>Cancel</button>
              <button onClick={submitEditPost} style={{ padding: '8px 12px', borderRadius: '6px', border: 'none', background: '#007bff', color: '#fff' }}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deletingPost && (
        <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setDeletingPost(null)}>
          <div className="modal" style={{ background: '#fff', borderRadius: '10px', padding: '16px', width: '90%', maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Delete Post</h3>
            <p>Are you sure you want to delete this post? This action cannot be undone.</p>
            <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setDeletingPost(null)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ddd', background: '#f7f7f7' }}>Cancel</button>
              <button onClick={confirmDeletePost} style={{ padding: '8px 12px', borderRadius: '6px', border: 'none', background: '#dc3545', color: '#fff' }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}