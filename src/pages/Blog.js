import React, { useState, useEffect } from 'react';
import { FaHeart, FaComment, FaShare, FaBookmark, FaUser, FaCalendarAlt, FaEye, FaEdit } from 'react-icons/fa';
import BlogWrite from '../components/BlogWrite';
import './Blog.css';

const Blog = ({ user }) => {
  const [likedPosts, setLikedPosts] = useState(new Set());
  const [bookmarkedPosts, setBookmarkedPosts] = useState(new Set());
  const [comments, setComments] = useState({});
  const [newCommentInputs, setNewCommentInputs] = useState({});
  const [isWriteOpen, setIsWriteOpen] = useState(false);
  const [blogPosts, setBlogPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedPosts, setExpandedPosts] = useState(new Set());

  // Load blogs from server
  useEffect(() => {
    loadBlogs();
  }, []);

  const loadBlogs = async () => {
    try {
      const response = await fetch('http://localhost:8000/blog/posts');
      if (response.ok) {
        const data = await response.json();
        setBlogPosts(data.posts || []);
        // Preload existing likes and comments in UI state
        if (user && user.id) {
          const liked = new Set();
          (data.posts || []).forEach(p => {
            if ((p.likedBy || []).includes(user.id)) liked.add(p.id);
          });
          setLikedPosts(liked);
        }
        const initialComments = {};
        (data.posts || []).forEach(p => {
          if (p.commentList && p.commentList.length > 0) {
            initialComments[p.id] = p.commentList.map(c => ({
              id: c.id,
              text: c.text,
              author: c.userName,
              timestamp: new Date(c.createdAt).toLocaleString()
            }));
          }
        });
        setComments(initialComments);
      } else {
        // Fallback to sample data if server fails
        setBlogPosts([
          {
            id: 1,
            title: "The Future of Telemedicine: A Medical Student's Perspective",
            author: "Dr. Sarah Johnson",
            authorRole: "Cardiology Resident",
            date: "October 15, 2023",
            readTime: "5 min read",
            views: 1240,
            likes: 89,
            comments: 23,
            shares: 12,
            image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
            excerpt: "As medical students, we're witnessing a revolution in healthcare delivery. Telemedicine has transformed from a niche practice to a mainstream solution, especially post-pandemic. Let's explore what this means for the future of medicine...",
            content: "The landscape of healthcare has undergone a dramatic transformation in recent years, with telemedicine emerging as a cornerstone of modern medical practice. As a medical student who has witnessed this evolution firsthand, I believe we're at the cusp of an even more significant change.\n\nTelemedicine isn't just about video calls with doctors. It's about creating a comprehensive digital ecosystem that includes remote monitoring, AI-assisted diagnostics, and personalized treatment plans. The integration of wearable devices, mobile health apps, and advanced analytics is creating unprecedented opportunities for preventive care.\n\nHowever, this digital transformation also brings challenges. The digital divide, privacy concerns, and the need for proper training are all critical issues that must be addressed. As future healthcare providers, we must be prepared to navigate these complexities while maintaining the human touch that defines quality medical care.\n\nThe future of telemedicine lies not in replacing traditional healthcare, but in augmenting it. By combining the convenience of digital health with the expertise of medical professionals, we can create a more accessible, efficient, and patient-centered healthcare system."
          },
          {
            id: 2,
            title: "Mental Health in Medical School: Breaking the Stigma",
            author: "Dr. Michael Chen",
            authorRole: "Psychiatry Resident",
            date: "October 12, 2023",
            readTime: "7 min read",
            views: 2100,
            likes: 156,
            comments: 45,
            shares: 28,
            image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
            excerpt: "Medical school is one of the most challenging periods in a healthcare professional's journey. The pressure, long hours, and high expectations can take a toll on mental health. It's time we address this issue openly...",
            content: "Medical school is often described as one of the most challenging periods in a healthcare professional's journey. The combination of rigorous academics, clinical rotations, and the constant pressure to excel can create a perfect storm for mental health challenges.\n\nRecent studies have shown that medical students experience depression and anxiety at rates significantly higher than the general population. Yet, there's still a pervasive stigma around seeking help for mental health issues in the medical community.\n\nThis stigma is particularly harmful because it prevents students from accessing the support they need. Many students fear that seeking mental health treatment will be seen as a sign of weakness or could negatively impact their career prospects.\n\nIt's crucial that we, as a medical community, work to break down these barriers. Mental health support should be readily available, confidential, and free from judgment. We need to create an environment where seeking help is seen as a sign of strength and self-awareness, not weakness.\n\nPractical steps include implementing peer support programs, providing access to counseling services, and creating a culture of openness about mental health challenges. By addressing these issues head-on, we can create a healthier, more supportive environment for future healthcare providers."
          },
          {
            id: 3,
            title: "Innovations in Medical Education: Learning Beyond the Textbook",
            author: "Dr. Emily Rodriguez",
            authorRole: "Medical Education Director",
            date: "October 10, 2023",
            readTime: "6 min read",
            views: 1800,
            likes: 134,
            comments: 31,
            shares: 19,
            image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
            excerpt: "The traditional medical education model is evolving rapidly. From virtual reality simulations to AI-powered learning platforms, technology is revolutionizing how we learn medicine...",
            content: "Medical education has traditionally relied on textbooks, lectures, and clinical rotations. While these methods have served us well, the rapid pace of medical advancement and technological innovation demands a more dynamic approach to learning.\n\nVirtual reality (VR) and augmented reality (AR) are transforming how students learn complex procedures. Instead of relying solely on cadavers or mannequins, students can now practice surgeries in immersive virtual environments that provide realistic feedback and allow for repeated practice without risk.\n\nArtificial intelligence is another game-changer in medical education. AI-powered platforms can personalize learning experiences, identify knowledge gaps, and provide targeted feedback. These systems can adapt to individual learning styles and pace, making education more effective and efficient.\n\nSimulation-based learning is becoming increasingly sophisticated. High-fidelity mannequins can simulate a wide range of medical conditions, allowing students to practice diagnosis and treatment in a controlled environment.\n\nHowever, technology alone isn't the solution. The key is integrating these innovations thoughtfully into the curriculum while maintaining the human elements of medical education. The goal is to enhance learning, not replace the essential aspects of medical training that require human interaction and clinical judgment."
          }
        ]);
      }
    } catch (error) {
      console.error('Error loading blogs:', error);
      // Keep sample data as fallback
    } finally {
      setIsLoading(false);
    }
  };

  const handleBlogCreated = (newBlog) => {
    setBlogPosts(prev => [newBlog, ...prev]);
  };

  const handleLike = async (postId) => {
    try {
      if (!user || !user.id) return alert('Please login to like');
      const response = await fetch(`http://localhost:8000/blog/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, userName: user.name })
      });
      if (response.ok) {
        const data = await response.json();
        setLikedPosts(prev => {
          const updated = new Set(prev);
          if (data.liked) updated.add(postId); else updated.delete(postId);
          return updated;
        });
        setBlogPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: data.likes } : p));
      }
    } catch (e) {
      console.error('Like failed', e);
    }
  };

  const handleBookmark = (postId) => {
    setBookmarkedPosts(prev => {
      const newBookmarked = new Set(prev);
      if (newBookmarked.has(postId)) {
        newBookmarked.delete(postId);
      } else {
        newBookmarked.add(postId);
      }
      return newBookmarked;
    });
  };

  const handleShare = (postId) => {
    if (navigator.share) {
      const post = blogPosts.find(p => p.id === postId);
      navigator.share({
        title: post.title,
        text: post.excerpt,
        url: window.location.href
      });
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const handleComment = async (postId) => {
    const text = (newCommentInputs[postId] || '').trim();
    if (!text) return;
    if (!user || !user.id) return alert('Please login to comment');
    try {
      const response = await fetch(`http://localhost:8000/blog/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, userName: user.name, text })
      });
      if (response.ok) {
        const data = await response.json();
        setComments(prev => ({
          ...prev,
          [postId]: [...(prev[postId] || []), {
            id: Date.now(),
            text: text,
            author: user.name || 'You',
            timestamp: new Date().toLocaleString()
          }]
        }));
        setBlogPosts(prev => prev.map(p => p.id === postId ? { ...p, comments: data.comments } : p));
        setNewCommentInputs(prev => ({ ...prev, [postId]: '' }));
      }
    } catch (e) {
      console.error('Add comment failed', e);
    }
  };

  const toggleExpand = (postId) => {
    setExpandedPosts(prev => {
      const updated = new Set(prev);
      if (updated.has(postId)) updated.delete(postId); else updated.add(postId);
      return updated;
    });
  };

  return (
    <div className="blog-container">
      <div className="blog-header">
        <div className="blog-header-content">
          <div>
            <h1>Medical Blog</h1>
            <p>Insights, research, and perspectives from the medical community</p>
          </div>
          {user && (
            <button 
              className="write-blog-btn"
              onClick={() => setIsWriteOpen(true)}
            >
              <FaEdit />
              Write Blog
            </button>
          )}
        </div>
      </div>

      <div className="blog-content">
        <div className="blog-content-wrapper">
        {isLoading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading blog posts...</p>
          </div>
        ) : blogPosts.length === 0 ? (
          <div className="no-posts">
            <h3>No blog posts yet</h3>
            <p>Be the first to share your medical insights!</p>
            {user && (
              <button 
                className="write-first-blog-btn"
                onClick={() => setIsWriteOpen(true)}
              >
                <FaEdit />
                Write First Blog
              </button>
            )}
          </div>
        ) : (
          blogPosts.map(post => (
          <div key={post.id} className="blog-post">
            {/* <div className="post-image">
              <img src={post.image} alt={post.title} />
            </div> */}
            
            <div className="post-content">
              <div className="post-meta">
                <div className="author-info">
                  <FaUser className="author-icon" />
                  <div>
                    <span className="author-name">{post.author}</span>
                    <span className="author-role">{post.authorRole}</span>
                  </div>
                </div>
                <div className="post-date">
                  <FaCalendarAlt className="date-icon" />
                  <span>{post.date}</span>
                </div>
              </div>

              <h2 className="post-title">{post.title}</h2>
              {expandedPosts.has(post.id) ? (
                <>
                  <p className="post-full-content">{post.content}</p>
                  <button className="read-more-btn" onClick={() => toggleExpand(post.id)}>Show less</button>
                </>
              ) : (
                <>
                  <p className="post-excerpt">{post.excerpt}</p>
                  <button className="read-more-btn" onClick={() => toggleExpand(post.id)}>Read more</button>
                </>
              )}

              <div className="post-stats">
                <div className="stat">
                  <FaEye className="stat-icon" />
                  <span>{post.views} views</span>
                </div>
                <div className="stat">
                  <span>{post.readTime}</span>
                </div>
              </div>

              <div className="post-actions">
                <button 
                  className={`action-btn ${likedPosts.has(post.id) ? 'liked' : ''}`}
                  onClick={() => handleLike(post.id)}
                >
                  <FaHeart className="action-icon" />
                  <span>{post.likes}</span>
                </button>

                <button className="action-btn">
                  <FaComment className="action-icon" />
                  <span>{post.comments + (comments[post.id]?.length || 0)}</span>
                </button>

                <button 
                  className="action-btn"
                  onClick={() => handleShare(post.id)}
                >
                  <FaShare className="action-icon" />
                  <span>{post.shares}</span>
                </button>

                <button 
                  className={`action-btn ${bookmarkedPosts.has(post.id) ? 'bookmarked' : ''}`}
                  onClick={() => handleBookmark(post.id)}
                >
                  <FaBookmark className="action-icon" />
                </button>
              </div>

              <div className="comment-section">
                <div className="comment-input">
                  <input
                    type="text"
                    placeholder="Add a comment..."
                    value={newCommentInputs[post.id] || ''}
                    onChange={(e) => setNewCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                    onKeyDown={(e) => e.key === 'Enter' && handleComment(post.id)}
                  />
                  <button onClick={() => handleComment(post.id)}>Post</button>
                </div>

                {comments[post.id] && comments[post.id].length > 0 && (
                  <div className="comments-list">
                    {comments[post.id].map(comment => (
                      <div key={comment.id} className="comment">
                        <div className="comment-author">{comment.author}</div>
                        <div className="comment-text">{comment.text}</div>
                        <div className="comment-time">{comment.timestamp}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))
        )}
        </div>
      </div>

      {/* Blog Write Modal */}
      {user && (
        <BlogWrite 
          isOpen={isWriteOpen}
          onClose={() => setIsWriteOpen(false)}
          user={user}
          onBlogCreated={handleBlogCreated}
        />
      )}
    </div>
  );
};

export default Blog;
