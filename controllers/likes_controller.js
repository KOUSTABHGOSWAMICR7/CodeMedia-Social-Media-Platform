const Like = require('../models/like');
const Post = require('../models/post');
const Comment = require('../models/comment');

const LIKEABLE = { Post, Comment };

// POST /likes/toggle?type=Post&id=...
module.exports.toggle = async function(req, res) {
    const { type, id } = req.query;
    const Model = Object.hasOwn(LIKEABLE, type) ? LIKEABLE[type] : null;
    const target = Model && await Model.findById(id);
    if (!target) {
        return res.status(404).json({ message: 'There is nothing to like here' });
    }

    const key = { user: req.user.id, likeable: target.id };
    const existing = await Like.findOneAndDelete(key);
    let update;

    if (existing) {
        update = { $pull: { likes: existing._id } };
    } else {
        const like = await Like.create({ ...key, onModel: type });
        update = { $addToSet: { likes: like._id } };
    }

    const updated = await Model.findByIdAndUpdate(target.id, update, { returnDocument: 'after' });
    return res.json({ liked: !existing, likes: updated.likes.length });
};
