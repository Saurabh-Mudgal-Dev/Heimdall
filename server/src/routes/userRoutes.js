const express = require('express');
const userController = require('../controllers/userController');
const auth = require('../middlewares/authMiddleware');
const authorize = require('../middlewares/roleMiddleware');

const router = express.Router();

router.get('/profile', auth, userController.getProfile);
router.put('/profile', auth, userController.updateProfile);

router.get('/', auth, authorize('super_admin'), userController.getAllUsers);
router.get('/:id', auth, authorize('super_admin'), userController.getUserById);
router.put('/:id', auth, authorize('super_admin'), userController.updateUser);
router.delete('/:id', auth, authorize('super_admin'), userController.deleteUser);

module.exports = router;
