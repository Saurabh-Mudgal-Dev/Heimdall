const express = require('express');
const evidenceController = require('../controllers/evidenceController');
const auth = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');
const { validate, schemas } = require('../middlewares/validationMiddleware');

const router = express.Router();

router.post('/', auth, authorize('investigator'), validate(schemas.createEvidence), evidenceController.create);
router.get('/', auth, evidenceController.getAll);
router.get('/:id', auth, evidenceController.getById);
router.put('/:id', auth, authorize('investigator', 'forensic_analyst'), evidenceController.update);
router.put('/:id/analyze', auth, authorize('forensic_analyst'), evidenceController.analyze);
router.post('/:id/flag', auth, authorize('forensic_analyst'), evidenceController.flag);
router.post('/:id/annotations', auth, authorize('prosecutor'), evidenceController.addAnnotation);

module.exports = router;
