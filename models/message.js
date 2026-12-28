const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    content: {
        type: String,
        required: true,
        trim: true,
        maxlength: 500
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

messageSchema.index({ createdAt: -1 });

// The newest messages, with the oldest of them first, the way a chat is read.
messageSchema.statics.recent = async function(limit) {
    const messages = await this.find().sort('-createdAt').limit(limit).populate('user', 'name');
    return messages.reverse();
};

module.exports = mongoose.model('Message', messageSchema);
