const crypto = require('crypto');
const path = require('path');
const multer = require('multer');

const AVATAR_URL = '/uploads/users/avatars';
const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

function pictureUpload(field, storage, maxMegabytes) {
    const upload = multer({
        storage,
        limits: { fileSize: maxMegabytes * 1024 * 1024 },
        fileFilter: function(req, file, done) {
            if (EXTENSIONS[file.mimetype]) {
                return done(null, true);
            }
            return done(new Error('Please choose a JPG, PNG or WebP picture'));
        }
    }).single(field);

    return function(req, res, next) {
        upload(req, res, function(err) {
            if (!err) {
                return next();
            }
            const message = err.code === 'LIMIT_FILE_SIZE' ?
                `Please choose a picture under ${maxMegabytes} MB` :
                err.message;
            if (req.xhr) {
                return res.status(400).json({ message });
            }
            req.flash('error', message);
            return res.redirect(field === 'avatar' ? `/users/profile/${req.user.id}` : '/');
        });
    };
}

module.exports.AVATAR_URL = AVATAR_URL;

// Profile pictures are saved as files.
module.exports.avatar = pictureUpload('avatar', multer.diskStorage({
    destination: path.join(__dirname, '..', AVATAR_URL),
    filename: (req, file, done) => done(null, crypto.randomUUID() + EXTENSIONS[file.mimetype])
}), 2);

// Post pictures stay in memory until the controller saves them in MongoDB.
module.exports.postImage = pictureUpload('image', multer.memoryStorage(), 5);
