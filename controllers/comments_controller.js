const Comment = require('../models/comment');
const Like = require('../models/like');
const Post = require('../models/post');
const mailer = require('../services/mailer');

module.exports.create = async function(req, res) {
    const post = await Post.findById(req.body.post).populate('user');
    if (!post) {
        return res.status(404).json({ message: 'That post no longer exists' });
    }

    const comment = await Comment.create({
        content: req.body.content,
        post: post.id,
        user: req.user.id
    });
    await Post.updateOne({ _id: post.id }, { $push: { comments: comment._id } });
    await comment.populate('user');

    mailer.newComment({ post, comment, author: req.user }); // not awaited, so the reply stays fast

    if (!req.xhr) {
        return res.redirect('/');
    }
    return res.render('_comment', { comment, layout: false }, function(err, html) {
        if (err) throw err;
        return res.status(201).json({ message: 'Comment added', html });
    });
};

module.exports.destroy = async function(req, res) {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
        return res.status(404).json({ message: 'That comment no longer exists' });
    }
    if (String(comment.user) !== req.user.id) {
        return res.status(403).json({ message: 'You can only delete your own comments' });
    }
    await Post.updateOne({ _id: comment.post }, { $pull: { comments: comment._id } });
    await Like.deleteMany({ likeable: comment._id });
    await comment.deleteOne();
    return res.json({ message: 'Comment deleted' });
};
