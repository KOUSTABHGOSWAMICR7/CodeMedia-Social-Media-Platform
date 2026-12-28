const Post = require('../../../models/post');

const PUBLIC_FIELDS = 'name avatar'; // no emails in the public API

module.exports.index = async function(req, res) {
    const posts = await Post.find()
        .sort('-createdAt')
        .limit(50)
        .populate('user', PUBLIC_FIELDS)
        .populate({ path: 'comments', populate: { path: 'user', select: PUBLIC_FIELDS } });
    return res.json({ message: 'List of posts', posts });
};

module.exports.destroy = async function(req, res) {
    const post = await Post.findById(req.params.id);
    if (!post) {
        return res.status(404).json({ message: 'That post no longer exists' });
    }
    if (String(post.user) !== req.user.id) {
        return res.status(403).json({ message: 'You can only delete your own posts' });
    }
    await post.deleteWithReplies();
    return res.json({ message: 'Post deleted' });
};
