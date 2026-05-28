const router = require('express').Router();
const ctrl   = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get   ('/profile',         ctrl.getProfile);
router.put   ('/profile',         ctrl.updateProfile);
router.post  ('/avatar',          ctrl.upload.single('avatar'), ctrl.uploadAvatar);
router.put   ('/change-password', ctrl.changePassword);
router.delete('/account',         ctrl.deleteAccount);
router.get   ('/stats',           ctrl.getUserStats);

module.exports = router;
