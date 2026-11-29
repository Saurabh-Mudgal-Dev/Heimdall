const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const auth = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');

const router = express.Router();

router.get('/admin', auth, authorize('super_admin'), dashboardController.getAdminStats);
router.get('/investigator', auth, authorize('investigator'), dashboardController.getInvestigatorStats);
router.get('/prosecutor', auth, authorize('prosecutor'), dashboardController.getProsecutorStats);
router.get('/analyst', auth, authorize('forensic_analyst'), dashboardController.getAnalystStats);

module.exports = router;
