const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const env = require('./environment');

const store = MongoStore.create({ mongoUrl: env.mongoUrl });

// One session middleware, shared by the web pages and the chat sockets.
module.exports.store = store;
module.exports.sessionMiddleware = session({
    name: 'codemedia',
    secret: env.sessionSecret,
    saveUninitialized: false,
    resave: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true,
        sameSite: 'lax', // other sites cannot send POST requests with this cookie
        secure: env.isProduction
    },
    store
});
