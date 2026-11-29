const express = require('express');
const custodyController = require('../controllers/custodyController');
const auth = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/:evidenceId', auth, custodyController.getByEvidence);
router.post('/:evidenceId', auth, custodyController.addEntry);

module.exports = router;
