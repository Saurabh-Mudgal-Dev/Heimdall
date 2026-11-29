const express = require('express');
const auditLogController = require('../controllers/auditLogController');
const auth = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');

const router = express.Router();

router.get('/', auth, authorize('super_admin'), auditLogController.getAll);
router.get('/entity/:entityId', auth, authorize('super_admin'), auditLogController.getByEntity);

module.exports = router;
