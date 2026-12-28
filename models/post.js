const mongoose = require('mongoose');
const Comment = require('./comment');
const Image = require('./image');
const Like = require('./like');

const postSchema = new mongoose.Schema({
    content: {
        type: String,
        // The caption can be left out when there is a picture.
        required: [function() { return !this.image; }, 'Write something or add a picture'],
        trim: true,
        maxlength: [2000, 'A post can have at most 2,000 characters']
    },
    image: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Image'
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

// Deleting a post also deletes its picture, its comments and every like on either of them.
postSchema.methods.deleteWithReplies = async function() {
    await Like.deleteMany({ likeable: { $in: [this._id, ...this.comments] } });
    await Comment.deleteMany({ post: this._id });
    await Image.deleteOne({ _id: this.image });
    await this.deleteOne();
};

module.exports = mongoose.model('Post', postSchema);
