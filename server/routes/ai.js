const router = require('express').Router();
const ctrl   = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/suggestions',   ctrl.getSuggestions);
router.get('/bmi',           ctrl.getBMIAnalysis);
router.get('/workout-plan',  ctrl.getWorkoutPlan);
router.get('/diet-plan',     ctrl.getDietPlan);

module.exports = router;
