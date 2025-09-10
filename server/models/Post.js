const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema(
	{
		content: { type: String, required: true, trim: true },
		image: { type: String, default: '' },
		authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
		authorName: { type: String, required: true, trim: true },
		authorRole: { type: String, trim: true, default: 'Medical Professional' },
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

function getPostModel(connection) {
	try {
		return connection.model('Post');
	} catch (_e) {
		return connection.model('Post', PostSchema);
	}
}

module.exports = { PostSchema, getPostModel };

