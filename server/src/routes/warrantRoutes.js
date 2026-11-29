const express = require('express');
const warrantController = require('../controllers/warrantController');
const auth = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');
const { validate, schemas } = require('../middlewares/validationMiddleware');

const router = express.Router();

router.post('/', auth, authorize('investigator'), validate(schemas.createWarrant), warrantController.create);
router.get('/', auth, warrantController.getAll);
router.get('/:id', auth, warrantController.getById);
router.put('/:id/review', auth, authorize('prosecutor', 'super_admin'), warrantController.review);
router.put('/:id', auth, authorize('prosecutor', 'super_admin'), warrantController.review);

module.exports = router;
