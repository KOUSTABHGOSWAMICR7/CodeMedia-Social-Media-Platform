const crypto = require('crypto');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');

const User = require('../models/user');
const env = require('./environment');

// Email and password
passport.use(new LocalStrategy({ usernameField: 'email' }, async function(email, password, done) {
    try {
        const user = await User.findByCredentials(email, password);
        if (!user) {
            return done(null, false, { message: 'Wrong email or password' });
        }
        return done(null, user);
    } catch (err) {
        return done(err);
    }
}));

// Google, only when it has been set up in .env
if (env.google.enabled) {
    passport.use(new GoogleStrategy({
        clientID: env.google.clientID,
        clientSecret: env.google.clientSecret,
        callbackURL: env.google.callbackURL,
        state: true
    }, async function(accessToken, refreshToken, profile, done) {
        try {
            const account = profile.emails && profile.emails[0];
            if (!account || account.verified === false) {
                return done(null, false, { message: 'Google did not share a verified email address' });
            }
            let user = await User.findOne({ email: account.value.toLowerCase() });
            if (!user) {
                user = await User.create({
                    name: profile.displayName || account.value.split('@')[0],
                    email: account.value,
                    // Nobody knows this password, so the account can only be opened through Google.
                    password: crypto.randomBytes(24).toString('hex')
                });
            }
            return done(null, user);
        } catch (err) {
            return done(err);
        }
    }));
}

// Bearer token, used by the API
passport.use(new JwtStrategy({
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: env.jwtSecret
}, async function(payload, done) {
    try {
        const user = await User.findById(payload.sub);
        return done(null, user || false);
    } catch (err) {
        return done(err);
    }
}));

passport.serializeUser((user, done) => done(null, user.id));

passport.deserializeUser(async function(id, done) {
    try {
        const user = await User.findById(id);
        return done(null, user || false);
    } catch (err) {
        return done(err);
    }
});

module.exports = passport;
