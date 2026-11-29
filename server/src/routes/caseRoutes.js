const express = require('express');
const caseController = require('../controllers/caseController');
const auth = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');
const { validate, schemas } = require('../middlewares/validationMiddleware');

const router = express.Router();

router.post('/', auth, authorize('investigator'), validate(schemas.createCase), caseController.create);
router.get('/', auth, caseController.getAll);
router.get('/:id', auth, caseController.getById);
router.put('/:id/status', auth, authorize('prosecutor', 'super_admin'), caseController.updateStatus);
router.put('/:id', auth, authorize('investigator', 'super_admin'), caseController.update);
router.delete('/:id', auth, authorize('investigator', 'super_admin'), caseController.remove);

module.exports = router;
