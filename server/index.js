const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Blog = require('./models/Blog');
const { getPostModel } = require('./models/Post');

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medconnect';
const PORT_SIGNUP = parseInt(process.env.PORT_SIGNUP || '5000', 10);
const PORT_LOGIN = parseInt(process.env.PORT_LOGIN || '8000', 10);
const POSTS_MONGO_URI = process.env.POSTS_MONGO_URI || MONGO_URI;

let postConnection = null;

async function connectToDatabase() {
	if (mongoose.connection.readyState === 1) return;
	await mongoose.connect(MONGO_URI, {
		serverSelectionTimeoutMS: 10000,
	});
}

async function getPostModelFromConn() {
	if (!postConnection) {
		postConnection = await mongoose.createConnection(POSTS_MONGO_URI, {
			serverSelectionTimeoutMS: 10000,
		}).asPromise();
	}
	return getPostModel(postConnection);
}

function buildApp() {
	const app = express();
	app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
	app.use(express.json());

	// Health
	app.get('/health', (_req, res) => {
		res.json({ status: 'ok' });
	});

	// Signup route expected by frontend at http://localhost:5000/signup
	app.post('/signup', async (req, res) => {
		try {
			const { name, email, password } = req.body || {};
			if (!name || !email || !password) {
				return res.status(400).json({ message: 'Name, email and password are required' });
			}

			await connectToDatabase();

			const existing = await User.findOne({ email: email.toLowerCase().trim() });
			if (existing) {
				return res.status(409).json({ message: 'User already exists with this email' });
			}

			const passwordHash = await bcrypt.hash(password, 10);
			const user = await User.create({
				name: name.trim(),
				email: email.toLowerCase().trim(),
				passwordHash,
			});

			return res.json({
				message: 'Signup successful',
				user: { id: user._id.toString(), name: user.name, email: user.email },
			});
		} catch (err) {
			console.error('Signup error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Login route expected by frontend at http://localhost:8000/login
	app.post('/login', async (req, res) => {
		try {
			const { email, password } = req.body || {};
			if (!email || !password) {
				return res.status(400).json({ message: 'Email and password are required' });
			}

			await connectToDatabase();

			const user = await User.findOne({ email: email.toLowerCase().trim() });
			if (!user) {
				return res.status(401).json({ message: 'Invalid credentials' });
			}

			const ok = await bcrypt.compare(password, user.passwordHash);
			if (!ok) {
				return res.status(401).json({ message: 'Invalid credentials' });
			}

			return res.json({
				message: 'Login successful',
				user: { 
					id: user._id.toString(), 
					name: user.name, 
					email: user.email,
					phone: user.phone || '',
					location: user.location || '',
					medicalSchool: user.medicalSchool || '',
					specialization: user.specialization || '',
					bio: user.bio || '',
					profilePicture: user.profilePicture || '',
					connections: user.connections || 0,
					sentRequests: user.sentRequests || 0,
					posts: user.posts || 0,
					blogPosts: user.blogPosts || 0
				},
			});
		} catch (err) {
			console.error('Login error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Get user profile
	app.get('/profile/:userId', async (req, res) => {
		try {
			const { userId } = req.params;
			if (!userId) {
				return res.status(400).json({ message: 'User ID is required' });
			}

			await connectToDatabase();

			const user = await User.findById(userId);
			if (!user) {
				return res.status(404).json({ message: 'User not found' });
			}

			return res.json({
				user: { 
					id: user._id.toString(), 
					name: user.name, 
					email: user.email,
					phone: user.phone || '',
					location: user.location || '',
					medicalSchool: user.medicalSchool || '',
					specialization: user.specialization || '',
					bio: user.bio || '',
					profilePicture: user.profilePicture || '',
					connections: user.connections || 0,
					sentRequests: user.sentRequests || 0,
					posts: user.posts || 0,
					blogPosts: user.blogPosts || 0
				},
			});
		} catch (err) {
			console.error('Get profile error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Update user profile
	app.put('/profile/:userId', async (req, res) => {
		try {
			const { userId } = req.params;
			const { 
				name, 
				phone, 
				location, 
				medicalSchool, 
				specialization, 
				bio, 
				profilePicture,
				connections,
				sentRequests,
				posts,
				blogPosts
			} = req.body || {};

			if (!userId) {
				return res.status(400).json({ message: 'User ID is required' });
			}

			await connectToDatabase();

			const updateData = {};
			if (name !== undefined) updateData.name = name.trim();
			if (phone !== undefined) updateData.phone = phone.trim();
			if (location !== undefined) updateData.location = location.trim();
			if (medicalSchool !== undefined) updateData.medicalSchool = medicalSchool.trim();
			if (specialization !== undefined) updateData.specialization = specialization.trim();
			if (bio !== undefined) updateData.bio = bio.trim();
			if (profilePicture !== undefined) updateData.profilePicture = profilePicture;
			if (connections !== undefined) updateData.connections = connections;
			if (sentRequests !== undefined) updateData.sentRequests = sentRequests;
			if (posts !== undefined) updateData.posts = posts;
			if (blogPosts !== undefined) updateData.blogPosts = blogPosts;

			const user = await User.findByIdAndUpdate(
				userId, 
				updateData, 
				{ new: true, runValidators: true }
			);

			if (!user) {
				return res.status(404).json({ message: 'User not found' });
			}

			return res.json({
				message: 'Profile updated successfully',
				user: { 
					id: user._id.toString(), 
					name: user.name, 
					email: user.email,
					phone: user.phone || '',
					location: user.location || '',
					medicalSchool: user.medicalSchool || '',
					specialization: user.specialization || '',
					bio: user.bio || '',
					profilePicture: user.profilePicture || '',
					connections: user.connections || 0,
					sentRequests: user.sentRequests || 0,
					posts: user.posts || 0,
					blogPosts: user.blogPosts || 0
				},
			});
		} catch (err) {
			console.error('Update profile error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Search users by name
	app.get('/search/users', async (req, res) => {
		try {
			const { q, currentUserId } = req.query;
			
			if (!q || !currentUserId) {
				return res.status(400).json({ message: 'Search query and current user ID are required' });
			}

			await connectToDatabase();

			// Search users by name (case insensitive)
			const users = await User.find({
				_id: { $ne: currentUserId }, // Exclude current user
				name: { $regex: q, $options: 'i' }
			}).select('name email specialization location profilePicture connections').limit(10);

			const searchResults = users.map(user => ({
				id: user._id.toString(),
				name: user.name,
				email: user.email,
				specialization: user.specialization || '',
				location: user.location || '',
				profilePicture: user.profilePicture || '',
				connections: user.connections || 0
			}));

			return res.json({ users: searchResults });
		} catch (err) {
			console.error('Search users error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Send connection request
	app.post('/connection/request', async (req, res) => {
		try {
			const { fromUserId, toUserId } = req.body;
			console.log('Connection request:', { fromUserId, toUserId });

			if (!fromUserId || !toUserId) {
				return res.status(400).json({ message: 'From user ID and to user ID are required' });
			}

			await connectToDatabase();

			// Check if request already exists
			const existingRequest = await User.findOne({
				_id: toUserId,
				'connectionRequests.from': fromUserId
			});

			if (existingRequest) {
				console.log('Request already exists');
				return res.status(400).json({ message: 'Connection request already sent' });
			}

			// Add connection request to target user
			const result = await User.findByIdAndUpdate(toUserId, {
				$push: {
					connectionRequests: {
						from: fromUserId,
						status: 'pending',
						createdAt: new Date()
					}
				}
			}, { new: true });

			console.log('Connection request added to user:', result ? 'Success' : 'Failed');

			// Increment sent requests for sender
			await User.findByIdAndUpdate(fromUserId, {
				$inc: { sentRequests: 1 }
			});

			console.log('Connection request sent successfully');
			return res.json({ message: 'Connection request sent successfully' });
		} catch (err) {
			console.error('Send connection request error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Get connection requests for a user
	app.get('/connection/requests/:userId', async (req, res) => {
		try {
			const { userId } = req.params;
			console.log('Getting connection requests for user:', userId);

			if (!userId) {
				return res.status(400).json({ message: 'User ID is required' });
			}

			await connectToDatabase();

			const user = await User.findById(userId).populate('connectionRequests.from', 'name email specialization profilePicture');
			
			if (!user) {
				console.log('User not found');
				return res.status(404).json({ message: 'User not found' });
			}

			console.log('User found, connection requests:', user.connectionRequests.length);

			const pendingRequests = user.connectionRequests
				.filter(req => req.status === 'pending')
				.map(req => ({
					id: req._id,
					from: {
						id: req.from._id.toString(),
						name: req.from.name,
						email: req.from.email,
						specialization: req.from.specialization || '',
						profilePicture: req.from.profilePicture || ''
					},
					createdAt: req.createdAt
				}));

			console.log('Pending requests:', pendingRequests.length);
			return res.json({ requests: pendingRequests });
		} catch (err) {
			console.error('Get connection requests error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Accept connection request
	app.post('/connection/accept', async (req, res) => {
		try {
			const { requestId, userId } = req.body;

			if (!requestId || !userId) {
				return res.status(400).json({ message: 'Request ID and user ID are required' });
			}

			await connectToDatabase();

			// Find and update the connection request
			const user = await User.findById(userId);
			const request = user.connectionRequests.id(requestId);

			if (!request || request.status !== 'pending') {
				return res.status(400).json({ message: 'Invalid or already processed request' });
			}

			// Update request status
			request.status = 'accepted';
			await user.save();

			// Add to connections for both users (increment connection count)
			await User.findByIdAndUpdate(userId, {
				$inc: { connections: 1 }
			});

			await User.findByIdAndUpdate(request.from, {
				$inc: { connections: 1 }
			});

			// Add the connection request to the sender's list as well
			await User.findByIdAndUpdate(request.from, {
				$push: {
					connectionRequests: {
						from: userId,
						status: 'accepted',
						createdAt: new Date()
					}
				}
			});

			return res.json({ message: 'Connection request accepted successfully' });
		} catch (err) {
			console.error('Accept connection request error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Reject connection request
	app.post('/connection/reject', async (req, res) => {
		try {
			const { requestId, userId } = req.body;

			if (!requestId || !userId) {
				return res.status(400).json({ message: 'Request ID and user ID are required' });
			}

			await connectToDatabase();

			// Find and update the connection request
			const user = await User.findById(userId);
			const request = user.connectionRequests.id(requestId);

			if (!request || request.status !== 'pending') {
				return res.status(400).json({ message: 'Invalid or already processed request' });
			}

			// Update request status
			request.status = 'rejected';
			await user.save();

			return res.json({ message: 'Connection request rejected successfully' });
		} catch (err) {
			console.error('Reject connection request error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Get user connections
	app.get('/connections/:userId', async (req, res) => {
		try {
			const { userId } = req.params;

			if (!userId) {
				return res.status(400).json({ message: 'User ID is required' });
			}

			await connectToDatabase();

			const user = await User.findById(userId);
			if (!user) {
				return res.status(404).json({ message: 'User not found' });
			}

			// Get accepted connections
			const acceptedRequests = user.connectionRequests.filter(req => req.status === 'accepted');
			const connectionIds = acceptedRequests.map(req => req.from);

			const connections = await User.find({
				_id: { $in: connectionIds }
			}).select('name email specialization profilePicture');

			return res.json({ connections: connections.map(conn => ({
				id: conn._id.toString(),
				name: conn.name,
				email: conn.email,
				specialization: conn.specialization || '',
				profilePicture: conn.profilePicture || ''
			})) });
		} catch (err) {
			console.error('Get connections error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Send chat message
	app.post('/chat/send', async (req, res) => {
		try {
			const { from, to, content, timestamp, senderName, receiverName } = req.body;

			if (!from || !to || !content) {
				return res.status(400).json({ message: 'From, to, and content are required' });
			}

			await connectToDatabase();

			// Store message in a simple way (in production, use a separate Message model)
			const message = {
				from,
				to,
				content,
				timestamp: timestamp || new Date(),
				senderName,
				receiverName
			};

			// For now, we'll store messages in a simple array in memory
			// In production, create a Message model and store in MongoDB
			if (!global.chatMessages) {
				global.chatMessages = [];
			}
			global.chatMessages.push(message);

			return res.json({ message: 'Message sent successfully' });
		} catch (err) {
			console.error('Send message error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Get chat messages
	app.get('/chat/messages/:userId', async (req, res) => {
		try {
			const { userId } = req.params;

			if (!userId) {
				return res.status(400).json({ message: 'User ID is required' });
			}

			// Get messages for this user
			const userMessages = (global.chatMessages || []).filter(msg => 
				msg.from === userId || msg.to === userId
			);

			// Sort by timestamp
			userMessages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

			return res.json({ messages: userMessages });
		} catch (err) {
			console.error('Get messages error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Create blog post
	app.post('/blog/create', async (req, res) => {
		try {
			console.log('Blog create request body:', req.body);
			
			const { title, content, author, authorRole, authorId } = req.body;

			if (!title || !content || !author || !authorId) {
				console.log('Missing required fields:', { title: !!title, content: !!content, author: !!author, authorId: !!authorId });
				return res.status(400).json({ message: 'Title, content, author, and authorId are required' });
			}

			await connectToDatabase();

			// Create blog post in MongoDB
			const blogPost = await Blog.create({
				title: title.trim(),
				content: content.trim(),
				author,
				authorRole: authorRole || 'Medical Professional',
				authorId,
				excerpt: content.substring(0, 200) + '...',
				readTime: Math.ceil(content.split(' ').length / 200) + ' min read'
			});

			// Update user's blog count
			await User.findByIdAndUpdate(authorId, {
				$inc: { blogPosts: 1 }
			});

			// Format response
			const formattedBlog = {
				id: blogPost._id.toString(),
				title: blogPost.title,
				content: blogPost.content,
				author: blogPost.author,
				authorRole: blogPost.authorRole,
				authorId: blogPost.authorId.toString(),
				date: blogPost.createdAt.toLocaleDateString('en-US', { 
					year: 'numeric', 
					month: 'long', 
					day: 'numeric' 
				}),
				readTime: blogPost.readTime,
				views: blogPost.views,
				likes: blogPost.likes,
				comments: blogPost.comments,
				shares: blogPost.shares,
				image: '',
				excerpt: blogPost.excerpt,
				createdAt: blogPost.createdAt
			};

			console.log('Blog post created successfully:', formattedBlog.id);
			return res.json({ 
				message: 'Blog post created successfully',
				blog: formattedBlog
			});
		} catch (err) {
			console.error('Create blog post error:', err);
			return res.status(500).json({ message: 'Internal server error: ' + err.message });
		}
	});

	// Get all blog posts
	app.get('/blog/posts', async (req, res) => {
		try {
			await connectToDatabase();

			// Get all blog posts from MongoDB, sorted by creation date (newest first)
			const blogs = await Blog.find()
				.sort({ createdAt: -1 })
				.populate('authorId', 'name email specialization profilePicture');

			// Format the response
			const posts = blogs.map(blog => ({
				id: blog._id.toString(),
				title: blog.title,
				content: blog.content,
				author: blog.author,
				authorRole: blog.authorRole,
				authorId: blog.authorId._id.toString(),
				date: blog.createdAt.toLocaleDateString('en-US', { 
					year: 'numeric', 
					month: 'long', 
					day: 'numeric' 
				}),
				readTime: blog.readTime,
				views: blog.views,
				likes: blog.likes,
				comments: blog.comments,
				shares: blog.shares,
				image: '',
				excerpt: blog.excerpt,
				createdAt: blog.createdAt,
				commentList: (blog.commentList || []).map(c => ({
					id: c._id.toString(),
					userId: c.userId.toString(),
					userName: c.userName,
					text: c.text,
					createdAt: c.createdAt
				})),
				likedBy: (blog.likedBy || []).map(id => id.toString())
			}));

			return res.json({ posts });
		} catch (err) {
			console.error('Get blog posts error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Toggle like on a blog post
	app.post('/blog/:blogId/like', async (req, res) => {
		try {
			const { blogId } = req.params;
			const { userId, userName } = req.body || {};
			if (!blogId || !userId) {
				return res.status(400).json({ message: 'blogId and userId are required' });
			}

			await connectToDatabase();
			const blog = await Blog.findById(blogId);
			if (!blog) {
				return res.status(404).json({ message: 'Blog not found' });
			}

			const alreadyLiked = blog.likedBy.some(id => id.toString() === userId);
			if (alreadyLiked) {
				blog.likedBy = blog.likedBy.filter(id => id.toString() !== userId);
				blog.likes = Math.max(0, (blog.likes || 0) - 1);
			} else {
				blog.likedBy.push(userId);
				blog.likes = (blog.likes || 0) + 1;
				// Notify author if someone else liked
				if (blog.authorId && blog.authorId.toString() !== userId) {
					await User.findByIdAndUpdate(blog.authorId, {
						$push: {
							notifications: {
								type: 'like',
								fromUser: userId,
								message: `${userName || 'Someone'} liked your blog: ${blog.title}`,
								blogId: blog._id,
								createdAt: new Date(),
								read: false
							}
						}
					});
				}
			}

			await blog.save();
			return res.json({ liked: !alreadyLiked, likes: blog.likes });
		} catch (err) {
			console.error('Toggle like error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Add a comment to a blog post
	app.post('/blog/:blogId/comment', async (req, res) => {
		try {
			const { blogId } = req.params;
			const { userId, userName, text } = req.body || {};
			if (!blogId || !userId || !text) {
				return res.status(400).json({ message: 'blogId, userId and text are required' });
			}

			await connectToDatabase();
			const blog = await Blog.findById(blogId);
			if (!blog) {
				return res.status(404).json({ message: 'Blog not found' });
			}

			blog.commentList.push({ userId, userName: userName || 'User', text: text.trim(), createdAt: new Date() });
			blog.comments = (blog.comments || 0) + 1;
			await blog.save();

			// Notify author if someone else commented
			if (blog.authorId && blog.authorId.toString() !== userId) {
				await User.findByIdAndUpdate(blog.authorId, {
					$push: {
						notifications: {
							type: 'comment',
							fromUser: userId,
							message: `${userName || 'Someone'} commented on your blog: ${blog.title}`,
							blogId: blog._id,
							createdAt: new Date(),
							read: false
						}
					}
				});
			}

			return res.json({ 
				message: 'Comment added', 
				comments: blog.comments, 
				comment: blog.commentList[blog.commentList.length - 1] 
			});
		} catch (err) {
			console.error('Add comment error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Get notifications (likes/comments + connections)
	app.get('/notifications/:userId', async (req, res) => {
		try {
			const { userId } = req.params;
			if (!userId) {
				return res.status(400).json({ message: 'User ID is required' });
			}

			await connectToDatabase();
			const user = await User.findById(userId)
				.populate('notifications.fromUser', 'name profilePicture specialization')
				.populate('notifications.blogId', 'title')
				.populate('notifications.postId', 'content');
			if (!user) return res.status(404).json({ message: 'User not found' });

			const notifs = (user.notifications || []).slice().reverse().map(n => ({
				id: n._id.toString(),
				type: n.type,
				from: n.fromUser ? {
					id: n.fromUser._id.toString(),
					name: n.fromUser.name,
					profilePicture: n.fromUser.profilePicture || '',
					specialization: n.fromUser.specialization || ''
				} : null,
				message: n.message,
				blog: n.blogId ? { id: n.blogId._id.toString(), title: n.blogId.title } : null,
				post: n.postId ? { id: n.postId._id.toString(), content: n.postId.content } : null,
				createdAt: n.createdAt,
				read: n.read
			}));

			return res.json({ notifications: notifs });
		} catch (err) {
			console.error('Get notifications error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// ===== Feed Posts APIs =====

	// Create a post
	app.post('/posts', async (req, res) => {
		try {
			const { content, authorId, authorName, authorRole } = req.body || {};
			if (!content || !authorId || !authorName) {
				return res.status(400).json({ message: 'content, authorId, authorName are required' });
			}
			await connectToDatabase();
			const PostModel = await getPostModelFromConn();
			const post = await PostModel.create({ content: content.trim(), image: (req.body.image || ''), authorId, authorName, authorRole: authorRole || 'Medical Professional' });
			return res.json({ 
				post: {
					id: post._id.toString(),
					content: post.content,
					image: post.image || '',
					authorId: post.authorId.toString(),
					authorName: post.authorName,
					authorRole: post.authorRole,
					likes: post.likes,
					comments: post.comments,
					shares: post.shares,
					createdAt: post.createdAt
				}
			});
		} catch (err) {
			console.error('Create post error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// List posts (newest first)
	app.get('/posts', async (_req, res) => {
		try {
			await connectToDatabase();
			const PostModel = await getPostModelFromConn();
			const posts = await PostModel.find().sort({ createdAt: -1 });
			return res.json({ posts: posts.map(p => ({
				id: p._id.toString(),
				content: p.content,
				image: p.image || '',
				authorId: p.authorId.toString(),
				authorName: p.authorName,
				authorRole: p.authorRole,
				likes: p.likes,
				comments: p.comments,
				shares: p.shares,
				likedBy: (p.likedBy || []).map(id => id.toString()),
				commentList: (p.commentList || []).map(c => ({ id: c._id.toString(), userId: c.userId.toString(), userName: c.userName, text: c.text, createdAt: c.createdAt })) ,
				createdAt: p.createdAt
			})) });
		} catch (err) {
			console.error('List posts error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Toggle like on post
	app.post('/posts/:postId/like', async (req, res) => {
		try {
			const { postId } = req.params;
			const { userId, userName } = req.body || {};
			if (!postId || !userId) return res.status(400).json({ message: 'postId and userId are required' });
			await connectToDatabase();
			const PostModel = await getPostModelFromConn();
			const post = await PostModel.findById(postId);
			if (!post) return res.status(404).json({ message: 'Post not found' });
			const already = post.likedBy.some(id => id.toString() === userId);
			if (already) {
				post.likedBy = post.likedBy.filter(id => id.toString() !== userId);
				post.likes = Math.max(0, post.likes - 1);
			} else {
				post.likedBy.push(userId);
				post.likes += 1;
				if (post.authorId.toString() !== userId) {
					await User.findByIdAndUpdate(post.authorId, {
						$push: { notifications: { type: 'like', fromUser: userId, message: `${userName || 'Someone'} liked your post`, postId: post._id, createdAt: new Date(), read: false } }
					});
				}
			}
			await post.save();
			return res.json({ liked: !already, likes: post.likes });
		} catch (err) {
			console.error('Toggle like post error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Add comment to post
	app.post('/posts/:postId/comment', async (req, res) => {
		try {
			const { postId } = req.params;
			const { userId, userName, text } = req.body || {};
			if (!postId || !userId || !text) return res.status(400).json({ message: 'postId, userId, text required' });
			await connectToDatabase();
			const PostModel = await getPostModelFromConn();
			const post = await PostModel.findById(postId);
			if (!post) return res.status(404).json({ message: 'Post not found' });
			post.commentList.push({ userId, userName: userName || 'User', text: text.trim(), createdAt: new Date() });
			post.comments += 1;
			await post.save();
			if (post.authorId.toString() !== userId) {
				await User.findByIdAndUpdate(post.authorId, {
					$push: { notifications: { type: 'comment', fromUser: userId, message: `${userName || 'Someone'} commented on your post`, postId: post._id, createdAt: new Date(), read: false } }
				});
			}
			return res.json({ comments: post.comments, comment: post.commentList[post.commentList.length - 1] });
		} catch (err) {
			console.error('Add comment post error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Edit post
	app.put('/posts/:postId', async (req, res) => {
		try {
			const { postId } = req.params;
			const { userId, content } = req.body || {};
			if (!postId || !userId || !content) return res.status(400).json({ message: 'postId, userId, content required' });
			await connectToDatabase();
			const PostModel = await getPostModelFromConn();
			const post = await PostModel.findById(postId);
			if (!post) return res.status(404).json({ message: 'Post not found' });
			if (post.authorId.toString() !== userId) return res.status(403).json({ message: 'Not allowed' });
			post.content = content.trim();
			await post.save();
			return res.json({ message: 'Updated', post: { id: post._id.toString(), content: post.content } });
		} catch (err) {
			console.error('Edit post error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Delete post
	app.delete('/posts/:postId', async (req, res) => {
		try {
			const { postId } = req.params;
			const { userId } = req.body || {};
			if (!postId || !userId) return res.status(400).json({ message: 'postId and userId required' });
			await connectToDatabase();
			const PostModel = await getPostModelFromConn();
			const post = await PostModel.findById(postId);
			if (!post) return res.status(404).json({ message: 'Post not found' });
			if (post.authorId.toString() !== userId) return res.status(403).json({ message: 'Not allowed' });
			await PostModel.deleteOne({ _id: postId });
			return res.json({ message: 'Deleted' });
		} catch (err) {
			console.error('Delete post error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	// Mark all notifications as read
	app.post('/notifications/:userId/mark-read', async (req, res) => {
		try {
			const { userId } = req.params;
			if (!userId) return res.status(400).json({ message: 'User ID is required' });

			await connectToDatabase();
			const user = await User.findById(userId);
			if (!user) return res.status(404).json({ message: 'User not found' });

			(user.notifications || []).forEach(n => { n.read = true; });
			await user.save();
			return res.json({ message: 'All notifications marked as read' });
		} catch (err) {
			console.error('Mark notifications read error:', err);
			return res.status(500).json({ message: 'Internal server error' });
		}
	});

	return app;
}

async function main() {
	const app = buildApp();

	// Start the same app on two ports to satisfy existing frontend endpoints
	app.listen(PORT_SIGNUP, () => {
		console.log(`Auth server listening for signup on http://localhost:${PORT_SIGNUP}`);
	});
	app.listen(PORT_LOGIN, () => {
		console.log(`Auth server listening for login on http://localhost:${PORT_LOGIN}`);
	});
}

main().catch((err) => {
	console.error('Fatal error starting server:', err);
	process.exit(1);
});


