const express = require('express');
const departmentController = require('../controllers/departmentController');
const auth = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');

const router = express.Router();

router.post('/', auth, authorize('super_admin'), departmentController.create);
router.get('/', auth, departmentController.getAll);
router.get('/:id', auth, departmentController.getById);
router.put('/:id', auth, authorize('super_admin'), departmentController.update);
router.delete('/:id', auth, authorize('super_admin'), departmentController.remove);

module.exports = router;
