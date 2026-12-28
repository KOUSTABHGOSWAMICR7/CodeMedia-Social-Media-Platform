const Post = require('../models/post');
const User = require('../models/user');
const Friendship = require('../models/friendship');

module.exports.home = async function(req, res) {
    const [posts, people, friendships] = await Promise.all([
        Post.find()
            .sort('-createdAt')
            .limit(50)
            .populate('user')
            .populate('likes')
            .populate({ path: 'comments', populate: ['user', 'likes'] }),
        User.find().sort('name').limit(100),
        req.user ? Friendship.find({ from_user: req.user.id }) : []
    ]);

    const friendIds = new Set(friendships.map((friendship) => String(friendship.to_user)));
    const others = people.filter((person) => !req.user || person.id !== req.user.id);

    return res.render('home', {
        title: 'CodeMedia',
        posts,
        friends: others.filter((person) => friendIds.has(person.id)),
        people: others.filter((person) => !friendIds.has(person.id))
    });
};
