const express = require('express');
const forensicReportController = require('../controllers/forensicReportController');
const auth = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');

const router = express.Router();

router.post('/', auth, authorize('forensic_analyst'), forensicReportController.create);
router.get('/', auth, forensicReportController.getAll);
router.get('/:id', auth, forensicReportController.getById);
router.put('/:id', auth, authorize('forensic_analyst'), forensicReportController.update);
router.put('/:id/review', auth, authorize('prosecutor', 'super_admin'), forensicReportController.review);

module.exports = router;
