const router = require('express').Router();
const ctrl   = require('../controllers/goalController');
const { protect } = require('../middleware/auth');
const { goalValidator, handleValidation } = require('../middleware/validation');

router.use(protect);

router.post  ('/',                  goalValidator, handleValidation, ctrl.createGoal);
router.get   ('/',                  ctrl.getGoals);
router.get   ('/:id',               ctrl.getGoal);
router.put   ('/:id',               ctrl.updateGoal);
router.delete('/:id',               ctrl.deleteGoal);
router.patch ('/:id/progress',      ctrl.updateProgress);

module.exports = router;
