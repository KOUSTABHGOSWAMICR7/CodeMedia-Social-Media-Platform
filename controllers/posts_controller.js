const Image = require('../models/image');
const Post = require('../models/post');

module.exports.create = async function(req, res) {
    const post = new Post({ content: req.body.content, user: req.user.id });
    if (req.file) {
        const image = new Image({ data: req.file.buffer, contentType: req.file.mimetype });
        post.image = image._id;
        await post.validate(); // so a refused post does not leave a picture behind
        await image.save();
    }
    await post.save();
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

module.exports.image = async function(req, res, next) {
    const image = await Image.findById(req.params.id);
    if (!image) {
        return next();
    }
    // A picture never changes, so the browser may keep it for a year.
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    return res.type(image.contentType).send(image.data);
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
