const Post = require('../models/post');

module.exports.create = async function(req, res) {
    const post = await Post.create({ content: req.body.content, user: req.user.id });
    await post.populate('user');

    if (!req.xhr) {
        return res.redirect('/');
    }
    // Send back the same HTML the home page uses, so there is only one template.
    return res.render('_post', { post, layout: false }, function(err, html) {
        if (err) throw err;
        return res.status(201).json({ message: 'Post published', html });
    });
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
