const express = require('express');
const friendshipsController = require('../controllers/friendships_controller');
const { requireSignIn, catchErrors } = require('../config/middleware');

const router = express.Router();

router.post('/toggle/:id', requireSignIn, catchErrors(friendshipsController.toggle));

module.exports = router;
