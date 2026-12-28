const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // The liked post or comment. onModel says which of the two it is.
    likeable: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'onModel'
    },
    onModel: {
        type: String,
        required: true,
        enum: ['Post', 'Comment']
    }
}, {
    timestamps: true
});

// One like per person, even if the button is clicked twice quickly.
likeSchema.index({ user: 1, likeable: 1 }, { unique: true });

module.exports = mongoose.model('Like', likeSchema);
