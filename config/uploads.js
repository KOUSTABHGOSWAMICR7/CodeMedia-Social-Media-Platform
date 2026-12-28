const crypto = require('crypto');
const path = require('path');
const multer = require('multer');

const AVATAR_URL = '/uploads/users/avatars';
const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const upload = multer({
    storage: multer.diskStorage({
        destination: path.join(__dirname, '..', AVATAR_URL),
        filename: (req, file, done) => done(null, crypto.randomUUID() + EXTENSIONS[file.mimetype])
    }),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: function(req, file, done) {
        if (EXTENSIONS[file.mimetype]) {
            return done(null, true);
        }
        return done(new Error('Please choose a JPG, PNG or WebP picture'));
    }
}).single('avatar');

module.exports.AVATAR_URL = AVATAR_URL;

module.exports.avatar = function(req, res, next) {
    upload(req, res, function(err) {
        if (!err) {
            return next();
        }
        req.flash('error', err.code === 'LIMIT_FILE_SIZE' ? 'Please choose a picture under 2 MB' : err.message);
        return res.redirect(`/users/profile/${req.user.id}`);
    });
};
