const mongoose = require('mongoose');

const locationTrackingSchema = new mongoose.Schema(
    {
        jobId: {
            type: mongoose.Schema.ObjectId,
            ref: 'Job',
            required: true,
        },
        driverId: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true,
        },
        latitude: {
            type: Number,
            required: true,
        },
        longitude: {
            type: Number,
            required: true,
        },
        event: {
            type: String,
            enum: ['JobStarted', 'JobCompleted', 'Milestone', 'LiveTracking'],
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('LocationTracking', locationTrackingSchema);
