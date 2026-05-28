const router = require('express').Router();
const ctrl   = require('../controllers/workoutController');
const { protect } = require('../middleware/auth');
const { workoutValidator, handleValidation } = require('../middleware/validation');

router.use(protect);

router.post  ('/',         workoutValidator, handleValidation, ctrl.createWorkout);
router.get   ('/',         ctrl.getWorkouts);
router.get   ('/stats',    ctrl.getStats);
router.get   ('/:id',      ctrl.getWorkout);
router.put   ('/:id',      workoutValidator, handleValidation, ctrl.updateWorkout);
router.delete('/:id',      ctrl.deleteWorkout);

module.exports = router;
