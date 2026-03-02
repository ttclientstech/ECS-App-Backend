const express = require('express');
const router = express.Router();
const { loginUser, getUserProfile, setupAdmin } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', loginUser);
router.post('/setup-admin', setupAdmin); // Endpoint to create the first admin
router.get('/profile', protect, getUserProfile);

module.exports = router;
