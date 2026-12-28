// const { json } = require('stream/consumers');
// const User = require('../../../models/user');
// const jwt = require('jsonwebtoken');

// module.exports.createSession = async function(req, res) {
//     try {
//         let user = await User.findOne({ email: req.body.email });
//         if (!user || req.body.password != user.password) {
//             res.json(422, {
//                 message: 'invalid username or password'
//             });
//         }
//         return res.json(200, {
//             message: 'Sign in successfully, here is your token keep it safe!',
//             data: {
//                 token: jwt.sign(user.toJSON(), 'codeial', { expiresIn: '10000000' })
//             }
//         })

//     } catch (err) {
//         console.log('**********Error in create session******', err);
//         return res.json(500, {
//             message: 'Internal server error'
//         });
//     }
// }

const User = require('../../../models/user');
const jwt = require('jsonwebtoken');
const env = require('../../../config/environment');

module.exports.createSession = async function(req, res) {

    try {
        const user = await User.findOne({ email: req.body.email });

        if (!user || user.password != req.body.password) {
            return res.status(422).json({
                message: "Invalid username or password"
            });
        }

        return res.status(200).json({
            message: 'Sign in successful, here is your token, please keep it safe!',
            data: {
                token: jwt.sign(user.toJSON(), env.jwt_secret, { expiresIn: '10000000' })
            }
        })

    } catch (err) {
        console.log('********', err);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
}