const mongoose = require('mongoose');
const Comment = require('./comment');
const Like = require('./like');

const postSchema = new mongoose.Schema({
    content: {
        type: String,
        required: [true, 'Write something before you post'],
        trim: true,
        maxlength: [2000, 'A post can have at most 2,000 characters']
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    comments: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment'
    }],
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Like'
    }]
}, {
    timestamps: true
});

// Deleting a post also deletes its comments and every like on either of them.
postSchema.methods.deleteWithReplies = async function() {
    await Like.deleteMany({ likeable: { $in: [this._id, ...this.comments] } });
    await Comment.deleteMany({ post: this._id });
    await this.deleteOne();
};

module.exports = mongoose.model('Post', postSchema);
