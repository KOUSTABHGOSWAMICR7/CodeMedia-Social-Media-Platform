const fs = require('fs/promises');
const path = require('path');
const User = require('../models/user');
const env = require('../config/environment');
const { AVATAR_URL } = require('../config/uploads');

const EMAIL_TAKEN = 11000; // MongoDB's code for a duplicate value

// The message to show for bad input, or null if the error is something else.
function inputProblem(err) {
    if (err.name === 'ValidationError') {
        return Object.values(err.errors)[0].message;
    }
    if (err.code === EMAIL_TAKEN) {
        return 'An account with that email already exists';
    }
    return null;
}

module.exports.signUpPage = function(req, res) {
    if (req.user) {
        return res.redirect('/');
    }
    return res.render('user_sign_up', { title: 'Sign up | CodeMedia', google: env.google.enabled });
};

module.exports.signInPage = function(req, res) {
    if (req.user) {
        return res.redirect('/');
    }
    return res.render('user_sign_in', { title: 'Sign in | CodeMedia', google: env.google.enabled });
};

module.exports.create = async function(req, res) {
    const { name, email, password, confirm_password } = req.body;

    if (password !== confirm_password) {
        req.flash('error', 'The two passwords do not match');
        return res.redirect('/users/sign-up');
    }
    try {
        // Named fields only, so a form cannot set anything else on the account.
        await User.create({ name, email, password });
    } catch (err) {
        const problem = inputProblem(err);
        if (!problem) throw err;
        req.flash('error', problem);
        return res.redirect('/users/sign-up');
    }
    req.flash('success', 'Account created. You can sign in now.');
    return res.redirect('/users/sign-in');
};

module.exports.signedIn = function(req, res) {
    req.flash('success', `Welcome, ${req.user.name}`);
    return res.redirect('/');
};

module.exports.signOut = function(req, res, next) {
    req.logout(function(err) {
        if (err) return next(err);
        req.flash('success', 'You have signed out');
        return res.redirect('/');
    });
};

module.exports.profile = async function(req, res, next) {
    const profileUser = await User.findById(req.params.id);
    if (!profileUser) {
        return next();
    }
    return res.render('user_profile', { title: `${profileUser.name} | CodeMedia`, profileUser });
};

// Always changes the signed-in user, whatever the request says.
module.exports.update = async function(req, res) {
    const user = await User.findById(req.user.id);
    const oldAvatar = user.avatar;
    user.name = req.body.name;
    user.email = req.body.email;
    if (req.file) {
        user.avatar = `${AVATAR_URL}/${req.file.filename}`;
    }

    try {
        await user.save();
    } catch (err) {
        if (req.file) {
            await fs.rm(req.file.path, { force: true });
        }
        const problem = inputProblem(err);
        if (!problem) throw err;
        req.flash('error', problem);
        return res.redirect(`/users/profile/${user.id}`);
    }

    if (req.file && oldAvatar) {
        await fs.rm(path.join(__dirname, '..', oldAvatar), { force: true });
    }
    req.flash('success', 'Profile updated');
    return res.redirect(`/users/profile/${user.id}`);
};
