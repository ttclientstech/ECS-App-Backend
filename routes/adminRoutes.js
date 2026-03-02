const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const {
    createDriver,
    getDrivers,
    createJob,
    getJobs,
    updateJob,
    deleteJob,
    assignDriver,
    uploadJobDocument,
    getActivityLogs,
    getDriverPerformance
} = require('../controllers/adminController');

// All admin routes are protected and require 'admin' role
router.use(protect, authorize('admin'));

// Driver Management
router.route('/drivers')
    .post(createDriver)
    .get(getDrivers);

// Job Management
router.route('/jobs')
    .post(createJob)
    .get(getJobs);

router.route('/jobs/:id')
    .put(updateJob)
    .delete(deleteJob);

router.post('/jobs/:id/assign', assignDriver);

// Document Upload
router.post('/jobs/:id/documents', upload.single('file'), uploadJobDocument);

// Reports
router.get('/reports/logs', getActivityLogs);
router.get('/reports/driver-performance', getDriverPerformance);

module.exports = router;
