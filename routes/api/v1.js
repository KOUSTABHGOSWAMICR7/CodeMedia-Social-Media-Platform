const express = require('express');
const passport = require('../../config/passport');
const postsApi = require('../../controllers/api/v1/posts_api');
const usersApi = require('../../controllers/api/v1/users_api');
const { catchErrors } = require('../../config/middleware');

const router = express.Router();

router.post('/users/create-session', catchErrors(usersApi.createSession));
router.get('/posts', catchErrors(postsApi.index));
router.delete('/posts/:id', passport.authenticate('jwt', { session: false }), catchErrors(postsApi.destroy));

module.exports = router;
