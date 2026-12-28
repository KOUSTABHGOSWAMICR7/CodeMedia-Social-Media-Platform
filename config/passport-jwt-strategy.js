// const passport = require('passport');
// const JWTStrategy = require('passport-jwt').Strategy;
// const ExtractJWT = require('passport-jwt').ExtractJwt;
// const User = require('../models/user');
// // const { ExtractJwt } = require('passport-jwt');

// var opts = {
//     jwtFromRequest: ExtractJWT.fromAuthHeaderAsBearerToken(),
//     secretOrKey: 'Codeial'
// }
// passport.use(new JWTStrategy(opts, async function(jwtPayload, done) {
//     //  console.log(jwtPayload);
//     try {
//         const user = await User.findById(jwtPayload._id);
//         // console.log(user);
//         if (user) {
//             return done(null, user);
//         } else {
//             return done(null, false);
//         }
//     } catch (err) {
//         console.log('Error in finding user in JWT', err);
//         return;
//     }
// }));
// module.exports = passport;





const passport = require('passport');
const JWTStrategy = require('passport-jwt').Strategy;
const ExtractJWT = require('passport-jwt').ExtractJwt;

const User = require('../models/user');
const env = require('../config/environment');

var opts = {}
opts.jwtFromRequest = ExtractJWT.fromAuthHeaderAsBearerToken();
opts.secretOrKey = env.jwt_secret;

passport.use(new JWTStrategy(opts, async function(jwtPayLoad, done) {

    await User.findById(jwtPayLoad._id, function(err, user) {
        if (err) {
            return done(err, false);
        }
        if (user) {
            return done(null, user);
        } else {
            return done(null, false);
        }
    })
}));

module.exports = passport;