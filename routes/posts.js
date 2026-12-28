const express = require('express');
const postsController = require('../controllers/posts_controller');
const uploads = require('../config/uploads');
const { requireSignIn, catchErrors } = require('../config/middleware');

const router = express.Router();

router.get('/images/:id', catchErrors(postsController.image));
router.post('/', requireSignIn, uploads.postImage, catchErrors(postsController.create));
router.delete('/:id', requireSignIn, catchErrors(postsController.destroy));

module.exports = router;
