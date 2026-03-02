const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const {
    getAssignedJobs,
    startJob,
    completeJob,
    uploadDeliveryProof
} = require('../controllers/driverController');

// All driver routes are protected and require 'driver' role
router.use(protect, authorize('driver'));

router.get('/jobs', getAssignedJobs);
router.post('/jobs/:id/start', startJob);
router.post('/jobs/:id/complete', completeJob);
router.post('/jobs/:id/proof', upload.single('file'), uploadDeliveryProof);

module.exports = router;
