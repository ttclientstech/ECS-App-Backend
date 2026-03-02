const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
    {
        customerName: {
            type: String,
            required: [true, 'Please add a customer name'],
        },
        contactNumber: {
            type: String,
            required: [true, 'Please add a contact number'],
        },
        pickupAddress: {
            type: String,
            required: [true, 'Please add a pickup address'],
        },
        deliveryAddress: {
            type: String,
            required: [true, 'Please add a delivery address'],
        },
        shipmentType: {
            type: String,
            enum: ['prepaid', 'nominated'],
            required: [true, 'Please specify shipment type'],
        },
        internalNotes: {
            type: String,
        },
        assignedDriver: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
        },
        status: {
            type: String,
            enum: ['Pending', 'Assigned', 'In Transit', 'Delivered'],
            default: 'Pending',
        },
        startTime: {
            type: Date,
        },
        completedTime: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Job', jobSchema);
