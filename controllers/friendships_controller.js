const Friendship = require('../models/friendship');
const User = require('../models/user');

// Adds the person as a friend, or removes them if they already are one.
module.exports.toggle = async function(req, res) {
    const person = await User.findById(req.params.id);
    if (!person || person.id === req.user.id) {
        req.flash('error', 'You cannot add that person');
        return res.redirect('/');
    }

    const key = { from_user: req.user.id, to_user: person.id };
    const removed = await Friendship.findOneAndDelete(key);
    if (!removed) {
        await Friendship.create(key);
    }

    req.flash('success', removed ? `${person.name} removed from your friends` : `${person.name} added to your friends`);
    return res.redirect('/');
};
