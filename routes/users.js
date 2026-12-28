const express = require('express');
const passport = require('../config/passport');
const env = require('../config/environment');
const uploads = require('../config/uploads');
const usersController = require('../controllers/users_controller');
const { requireSignIn, catchErrors } = require('../config/middleware');

const router = express.Router();
const onFailure = { failureRedirect: '/users/sign-in', failureFlash: true };

router.get('/sign-up', usersController.signUpPage);
router.post('/create', catchErrors(usersController.create));

router.get('/sign-in', usersController.signInPage);
router.post('/create-session',
    passport.authenticate('local', { ...onFailure, badRequestMessage: 'Please enter your email and password' }),
    usersController.signedIn);
router.post('/sign-out', usersController.signOut);

router.get('/profile/:id', requireSignIn, catchErrors(usersController.profile));
router.post('/update', requireSignIn, uploads.avatar, catchErrors(usersController.update));

if (env.google.enabled) {
    router.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
    router.get('/auth/google/callback', passport.authenticate('google', onFailure), usersController.signedIn);
}

module.exports = router;
