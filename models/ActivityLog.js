const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true,
        },
        action: {
            type: String,
            required: true,
        },
        details: {
            type: String,
        },
        jobId: {
            type: mongoose.Schema.ObjectId,
            ref: 'Job',
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('ActivityLog', activityLogSchema);
