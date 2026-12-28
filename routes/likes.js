const express = require('express');
const likesController = require('../controllers/likes_controller');
const { requireSignIn, catchErrors } = require('../config/middleware');

const router = express.Router();

router.post('/toggle', requireSignIn, catchErrors(likesController.toggle));

module.exports = router;
