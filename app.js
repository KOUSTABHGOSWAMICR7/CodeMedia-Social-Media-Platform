const path = require('path');
const express = require('express');
const expressLayouts = require('express-ejs-layouts');

const env = require('./config/environment');
const passport = require('./config/passport');
const { sessionMiddleware } = require('./config/session');
const middleware = require('./config/middleware');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('layout extractScripts', true);
// Plain values only: "?id[$ne]=x" must not turn into a database operator.
app.set('query parser', 'simple');
app.disable('x-powered-by');
if (env.isProduction) {
    app.set('trust proxy', 1);
}

app.use(function(req, res, next) {
    res.set('X-Content-Type-Options', 'nosniff');
    next();
});
app.use(express.static(path.join(__dirname, 'assets')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.urlencoded({ extended: false }));

app.use(sessionMiddleware);
app.use(passport.initialize());
app.use(passport.session());
app.use(middleware.flash);
app.use(middleware.setLocals);
app.use(expressLayouts);

app.use('/', require('./routes'));
app.use(middleware.notFound);
app.use(middleware.handleError);

module.exports = app;
