const router = require('express').Router();
const ctrl   = require('../controllers/healthController');
const { protect }           = require('../middleware/auth');
const { healthDataValidator, handleValidation } = require('../middleware/validation');

router.use(protect);

router.post('/',            healthDataValidator, handleValidation, ctrl.logHealth);
router.get ('/today',       ctrl.getToday);
router.get ('/history',     ctrl.getHistory);
router.get ('/analytics',   ctrl.getAnalytics);
router.get ('/summary',     ctrl.getSummary);
router.put ('/:id',         healthDataValidator, handleValidation, ctrl.updateHealth);
router.delete('/:id',       ctrl.deleteHealth);

module.exports = router;
