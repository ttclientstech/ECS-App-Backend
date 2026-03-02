const User = require('../models/User');
const Job = require('../models/Job');
const Document = require('../models/Document');
const ActivityLog = require('../models/ActivityLog');
const { logActivity } = require('../utils/logger');

// --- USER MANAGEMENT ---

// @desc    Create a driver account
// @route   POST /api/admin/drivers
// @access  Private/Admin
const createDriver = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
            role: 'driver',
        });

        await logActivity(req.user._id, 'CREATED_DRIVER', `Created driver ${user.email}`);

        res.status(201).json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all drivers
// @route   GET /api/admin/drivers
// @access  Private/Admin
const getDrivers = async (req, res) => {
    try {
        const drivers = await User.find({ role: 'driver' }).select('-password');
        res.json(drivers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- JOB MANAGEMENT ---

// @desc    Create a job
// @route   POST /api/admin/jobs
// @access  Private/Admin
const createJob = async (req, res) => {
    try {
        const {
            customerName,
            contactNumber,
            pickupAddress,
            deliveryAddress,
            shipmentType,
            internalNotes,
            assignedDriver
        } = req.body;

        const jobDetails = {
            customerName,
            contactNumber,
            pickupAddress,
            deliveryAddress,
            shipmentType,
            internalNotes
        };

        if (assignedDriver) {
            jobDetails.assignedDriver = assignedDriver;
            jobDetails.status = 'Assigned';
        }

        const job = await Job.create(jobDetails);

        await logActivity(req.user._id, 'CREATED_JOB', `Created job for ${customerName}`, job._id);

        res.status(201).json(job);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all jobs
// @route   GET /api/admin/jobs
// @access  Private/Admin
const getJobs = async (req, res) => {
    try {
        const filter = {};
        if (req.query.status) {
            filter.status = req.query.status;
        }

        // Pagination (optional but good practice)
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const jobs = await Job.find(filter)
            .populate('assignedDriver', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Job.countDocuments(filter);

        res.json({
            total,
            page,
            pages: Math.ceil(total / limit),
            data: jobs
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a job
// @route   PUT /api/admin/jobs/:id
// @access  Private/Admin
const updateJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        await logActivity(req.user._id, 'UPDATED_JOB', `Updated job details`, job._id);

        res.json(updatedJob);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a job
// @route   DELETE /api/admin/jobs/:id
// @access  Private/Admin
const deleteJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        await job.deleteOne();

        await logActivity(req.user._id, 'DELETED_JOB', `Deleted job ${job.customerName}`, job._id);

        res.json({ message: 'Job removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Assign driver to job
// @route   POST /api/admin/jobs/:id/assign
// @access  Private/Admin
const assignDriver = async (req, res) => {
    try {
        const { driverId } = req.body;

        const driver = await User.findById(driverId);
        if (!driver || driver.role !== 'driver') {
            return res.status(400).json({ message: 'Invalid driver selected' });
        }

        const job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        job.assignedDriver = driverId;
        if (job.status === 'Pending') {
            job.status = 'Assigned';
        }
        await job.save();

        await logActivity(req.user._id, 'ASSIGNED_DRIVER', `Assigned driver ${driver.name} to job`, job._id);

        res.json(job);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Upload document for a job
// @route   POST /api/admin/jobs/:id/documents
// @access  Private/Admin
const uploadJobDocument = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const { fileType } = req.body;

        if (!fileType) {
            return res.status(400).json({ message: 'File type is required (e.g. DeliveryOrder, Invoice)' });
        }

        const job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        const document = await Document.create({
            jobId: job._id,
            fileName: req.file.originalname,
            filePath: req.file.path.replace(/\\/g, '/'),
            fileType,
            uploadedBy: req.user._id
        });

        await logActivity(req.user._id, 'UPLOADED_DOCUMENT', `Uploaded ${fileType}`, job._id);

        res.status(201).json(document);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- REPORTS & DASHBOARD ---

// @desc    Get activity logs
// @route   GET /api/admin/reports/logs
// @access  Private/Admin
const getActivityLogs = async (req, res) => {
    try {
        const logs = await ActivityLog.find()
            .populate('userId', 'name email role')
            .populate('jobId', 'customerName')
            .sort({ createdAt: -1 })
            .limit(100);

        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get driver performance (simple summary)
// @route   GET /api/admin/reports/driver-performance
// @access  Private/Admin
const getDriverPerformance = async (req, res) => {
    try {
        const drivers = await User.find({ role: 'driver' }).select('name email');

        const performanceData = await Promise.all(drivers.map(async (driver) => {
            const completedJobs = await Job.countDocuments({ assignedDriver: driver._id, status: 'Delivered' });
            const inProgressJobs = await Job.countDocuments({ assignedDriver: driver._id, status: { $in: ['Assigned', 'In Transit'] } });

            return {
                driverId: driver._id,
                name: driver.name,
                completedJobs,
                inProgressJobs
            };
        }));

        res.json(performanceData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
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
};
