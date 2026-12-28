const express = require('express');
const postsController = require('../controllers/posts_controller');
const { requireSignIn, catchErrors } = require('../config/middleware');

const router = express.Router();

router.post('/', requireSignIn, catchErrors(postsController.create));
router.delete('/:id', requireSignIn, catchErrors(postsController.destroy));

module.exports = router;
