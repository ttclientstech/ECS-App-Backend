const Job = require('../models/Job');
const Document = require('../models/Document');
const LocationTracking = require('../models/LocationTracking');
const { logActivity } = require('../utils/logger');

// @desc    Get assigned jobs for logged in driver
// @route   GET /api/driver/jobs
// @access  Private/Driver
const getAssignedJobs = async (req, res) => {
    try {
        const jobs = await Job.find({ assignedDriver: req.user._id })
            .populate('assignedDriver', 'name email')
            .sort({ createdAt: -1 });

        res.json(jobs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Start a job
// @route   POST /api/driver/jobs/:id/start
// @access  Private/Driver
const startJob = async (req, res) => {
    try {
        const { latitude, longitude } = req.body;

        if (!latitude || !longitude) {
            return res.status(400).json({ message: 'GPS coordinates required' });
        }

        const job = await Job.findOne({ _id: req.params.id, assignedDriver: req.user._id });

        if (!job) {
            return res.status(404).json({ message: 'Job not found or not assigned to you' });
        }

        if (job.status !== 'Assigned') {
            return res.status(400).json({ message: `Cannot start job with status: ${job.status}` });
        }

        job.status = 'In Transit';
        job.startTime = Date.now();
        await job.save();

        await LocationTracking.create({
            jobId: job._id,
            driverId: req.user._id,
            latitude,
            longitude,
            event: 'JobStarted'
        });

        await logActivity(req.user._id, 'JOB_STARTED', `Driver started journey`, job._id);

        res.json(job);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Complete a job
// @route   POST /api/driver/jobs/:id/complete
// @access  Private/Driver
const completeJob = async (req, res) => {
    try {
        const { latitude, longitude } = req.body;

        if (!latitude || !longitude) {
            return res.status(400).json({ message: 'GPS coordinates required' });
        }

        const job = await Job.findOne({ _id: req.params.id, assignedDriver: req.user._id });

        if (!job) {
            return res.status(404).json({ message: 'Job not found or not assigned to you' });
        }

        if (job.status !== 'In Transit') {
            return res.status(400).json({ message: `Cannot complete job with status: ${job.status}` });
        }

        job.status = 'Delivered';
        job.completedTime = Date.now();
        await job.save();

        await LocationTracking.create({
            jobId: job._id,
            driverId: req.user._id,
            latitude,
            longitude,
            event: 'JobCompleted'
        });

        await logActivity(req.user._id, 'JOB_COMPLETED', `Driver completed delivery`, job._id);

        res.json(job);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Upload delivery proof (Signature or Photo)
// @route   POST /api/driver/jobs/:id/proof
// @access  Private/Driver
const uploadDeliveryProof = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const { fileType } = req.body; // 'Signature' or 'PhotoEvidence'

        if (!fileType || !['Signature', 'PhotoEvidence'].includes(fileType)) {
            return res.status(400).json({ message: 'Valid fileType is required (Signature or PhotoEvidence)' });
        }

        const job = await Job.findOne({ _id: req.params.id, assignedDriver: req.user._id });

        if (!job) {
            return res.status(404).json({ message: 'Job not found or not assigned to you' });
        }

        const document = await Document.create({
            jobId: job._id,
            fileName: req.file.originalname,
            filePath: req.file.path.replace(/\\/g, '/'),
            fileType,
            uploadedBy: req.user._id
        });

        await logActivity(req.user._id, 'UPLOADED_PROOF', `Uploaded ${fileType}`, job._id);

        res.status(201).json(document);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAssignedJobs,
    startJob,
    completeJob,
    uploadDeliveryProof
};
