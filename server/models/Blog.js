const mongoose = require('mongoose');

const BlogSchema = new mongoose.Schema(
	{
		title: { type: String, required: true, trim: true },
		content: { type: String, required: true, trim: true },
		author: { type: String, required: true, trim: true },
		authorRole: { type: String, trim: true, default: 'Medical Professional' },
		authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
		excerpt: { type: String, trim: true },
		readTime: { type: String, trim: true },
		views: { type: Number, default: 0 },
		likes: { type: Number, default: 0 },
		likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
		comments: { type: Number, default: 0 },
		commentList: [{
			userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
			userName: { type: String, required: true, trim: true },
			text: { type: String, required: true, trim: true },
			createdAt: { type: Date, default: Date.now }
		}],
		shares: { type: Number, default: 0 }
	},
	{ timestamps: true }
);

module.exports = mongoose.model('Blog', BlogSchema);
