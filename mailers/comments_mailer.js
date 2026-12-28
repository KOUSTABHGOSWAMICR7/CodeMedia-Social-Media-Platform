const nodeMailer = require('../config/nodemailer');


//this is another way of exporting method
exports.newComment = (comment) => {
    console.log('inside new comment mailer', comment);

    let htmlString = nodeMailer.renderTemplate({ comment: comment }, '/comments/new_comment.ejs');
    nodeMailer.transporter.sendMail({
        from: 'koustabhgoswami12345@gmail.com',
        to: comment.user.email,
        subject: 'New Comment Published!',
        html: htmlString
    }, (err, info) => {
        if (err) {
            console.log('error in sending mail', err);
            return;
        }
        console.log('Mail Delivered', info);
        return;
    });
}