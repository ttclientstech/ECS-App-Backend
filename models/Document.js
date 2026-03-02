const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
    {
        jobId: {
            type: mongoose.Schema.ObjectId,
            ref: 'Job',
            required: true,
        },
        fileName: {
            type: String,
            required: true,
        },
        filePath: {
            type: String,
            required: true,
        },
        fileType: {
            type: String,
            enum: [
                'DeliveryOrder',
                'Invoice',
                'CustomsRelease',
                'ProofOfDelivery',
                'Signature',
                'PhotoEvidence',
                'Other'
            ],
            required: true,
        },
        uploadedBy: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Document', documentSchema);
