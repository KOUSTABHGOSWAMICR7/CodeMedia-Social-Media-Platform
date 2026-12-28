const mongoose = require('mongoose');

const friendshipSchema = new mongoose.Schema({
    // The person who added the friend
    from_user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // The person who was added
    to_user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

friendshipSchema.index({ from_user: 1, to_user: 1 }, { unique: true });

module.exports = mongoose.model('Friendship', friendshipSchema);
