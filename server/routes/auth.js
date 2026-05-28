const router = require('express').Router();
const ctrl   = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { registerValidator, loginValidator, handleValidation } = require('../middleware/validation');

router.post('/register', registerValidator, handleValidation, ctrl.register);
router.post('/login',    loginValidator,    handleValidation, ctrl.login);
router.post('/refresh',  ctrl.refreshToken);
router.post('/logout',   protect, ctrl.logout);
router.get ('/me',       protect, ctrl.getMe);
router.post('/forgot-password', ctrl.forgotPassword);
router.post('/reset-password/:token', ctrl.resetPassword);

module.exports = router;
