const express = require('express');
const commentsController = require('../controllers/comments_controller');
const { requireSignIn, catchErrors } = require('../config/middleware');

const router = express.Router();

router.post('/', requireSignIn, catchErrors(commentsController.create));
router.delete('/:id', requireSignIn, catchErrors(commentsController.destroy));

module.exports = router;
