// Messages that are shown once, on the next page: req.flash('error', 'Text') saves one,
// and req.flash('error') takes out everything saved so far.
module.exports.flash = function(req, res, next) {
    req.flash = function(type, message) {
        const saved = req.session.flash || {};
        if (message) {
            req.session.flash = { ...saved, [type]: [...(saved[type] || []), message] };
            return;
        }
        const messages = saved[type] || [];
        if (messages.length) {
            delete saved[type];
        }
        return messages;
    };
    next();
};

// Values that every page needs.
module.exports.setLocals = function(req, res, next) {
    res.locals.user = req.user;
    res.locals.flash = {
        success: req.flash('success'),
        error: req.flash('error')
    };
    next();
};

module.exports.requireSignIn = function(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    if (req.xhr) {
        return res.status(401).json({ message: 'Please sign in first' });
    }
    return res.redirect('/users/sign-in');
};

// Express 4 does not catch errors thrown by async functions, so this passes them on.
module.exports.catchErrors = (handler) => (req, res, next) =>
    Promise.resolve(handler(req, res, next)).catch(next);

module.exports.notFound = function(req, res) {
    if (req.xhr || req.path.startsWith('/api')) {
        return res.status(404).json({ message: 'Not found' });
    }
    return res.status(404).render('error', {
        title: 'Page not found',
        message: 'We could not find that page.'
    });
};

module.exports.handleError = function(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    // A malformed id in the address means there is nothing there.
    if (err.name === 'CastError') {
        return module.exports.notFound(req, res);
    }

    const isInvalidInput = err.name === 'ValidationError';
    const status = isInvalidInput ? 400 : 500;
    const message = isInvalidInput ?
        Object.values(err.errors)[0].message :
        'Something went wrong. Please try again.';

    if (status === 500) {
        console.error(err);
    }
    if (req.xhr || req.path.startsWith('/api')) {
        return res.status(status).json({ message });
    }
    return res.status(status).render('error', { title: 'Something went wrong', message });
};
