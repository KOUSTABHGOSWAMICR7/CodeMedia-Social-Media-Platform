const express = require('express');
const homeController = require('../controllers/home_controller');
const { catchErrors } = require('../config/middleware');

const router = express.Router();

router.get('/', catchErrors(homeController.home));
router.use('/users', require('./users'));
router.use('/posts', require('./posts'));
router.use('/comments', require('./comments'));
router.use('/likes', require('./likes'));
router.use('/friendships', require('./friendships'));
router.use('/api/v1', require('./api/v1'));

module.exports = router;
