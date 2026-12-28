const mongoose = require('mongoose');

// The picture of a post. It has its own collection, so loading the posts stays fast.
const imageSchema = new mongoose.Schema({
    data: {
        type: Buffer,
        required: true
    },
    contentType: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Image', imageSchema);
