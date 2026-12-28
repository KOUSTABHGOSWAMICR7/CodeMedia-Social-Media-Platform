const jwt = require('jsonwebtoken');
const User = require('../../../models/user');
const env = require('../../../config/environment');

module.exports.createSession = async function(req, res) {
    const user = await User.findByCredentials(req.body.email, req.body.password);
    if (!user) {
        return res.status(401).json({ message: 'Wrong email or password' });
    }
    // The token holds only the user's id. Anyone can read what is inside a JWT.
    const token = jwt.sign({}, env.jwtSecret, { subject: user.id, expiresIn: '1d' });
    return res.json({ message: 'Signed in', data: { token } });
};
