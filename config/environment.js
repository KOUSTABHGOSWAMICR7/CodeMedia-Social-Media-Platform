require('dotenv').config({ quiet: true });
const crypto = require('crypto');

const isProduction = process.env.NODE_ENV === 'production';

// Production must be given real secrets. In development a random one is enough,
// it only means everyone is signed out when the server restarts.
function secret(name) {
    if (process.env[name]) {
        return process.env[name];
    }
    if (isProduction) {
        throw new Error(`${name} must be set in production`);
    }
    return crypto.randomBytes(32).toString('hex');
}

module.exports = {
    isProduction,
    port: Number(process.env.PORT) || 8000,
    mongoUrl: process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/codemedia_development',
    sessionSecret: secret('SESSION_SECRET'),
    jwtSecret: secret('JWT_SECRET'),
    google: {
        enabled: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:8000/users/auth/google/callback'
    },
    mail: {
        enabled: Boolean(process.env.GMAIL_USERNAME && process.env.GMAIL_APP_PASSWORD),
        user: process.env.GMAIL_USERNAME,
        pass: process.env.GMAIL_APP_PASSWORD
    }
};
