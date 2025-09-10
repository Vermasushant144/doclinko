const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
	{
		name: { type: String, required: true, trim: true },
		email: { type: String, required: true, unique: true, lowercase: true, trim: true },
		passwordHash: { type: String, required: true },
		// Profile fields
		phone: { type: String, trim: true, default: '' },
		location: { type: String, trim: true, default: '' },
		medicalSchool: { type: String, trim: true, default: '' },
		specialization: { type: String, trim: true, default: '' },
		bio: { type: String, trim: true, default: '' },
		profilePicture: { type: String, default: '' },
		// Stats
		connections: { type: Number, default: 0 },
		sentRequests: { type: Number, default: 0 },
		posts: { type: Number, default: 0 },
		blogPosts: { type: Number, default: 0 },
		// Connection requests
		connectionRequests: [{
			from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
			status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
			createdAt: { type: Date, default: Date.now }
		}],
		// Notifications
		notifications: [{
			type: { type: String, enum: ['like', 'comment', 'connection'], required: true },
			fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
			message: { type: String, required: true },
			blogId: { type: mongoose.Schema.Types.ObjectId, ref: 'Blog' },
			postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
			createdAt: { type: Date, default: Date.now },
			read: { type: Boolean, default: false }
		}]
	},
	{ timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);


