const path = require('path');
const ejs = require('ejs');
const nodemailer = require('nodemailer');
const env = require('../config/environment');

const transporter = env.mail.enabled ?
    nodemailer.createTransport({ service: 'gmail', auth: { user: env.mail.user, pass: env.mail.pass } }) :
    null;

// Tells the author of a post that someone commented on it.
// A failed email is logged and never breaks the comment itself.
module.exports.newComment = async function({ post, comment, author }) {
    if (!transporter || post.user.id === author.id) {
        return;
    }
    try {
        const template = path.join(__dirname, '../views/mailers/new_comment.ejs');
        const html = await ejs.renderFile(template, { post, comment, author });
        await transporter.sendMail({
            from: env.mail.user,
            to: post.user.email,
            subject: 'New comment on your CodeMedia post',
            html
        });
    } catch (err) {
        console.error('Could not send the comment email:', err.message);
    }
};
