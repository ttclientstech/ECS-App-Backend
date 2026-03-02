const ActivityLog = require('../models/ActivityLog');

const logActivity = async (userId, action, details = '', jobId = null) => {
    try {
        await ActivityLog.create({
            userId,
            action,
            details,
            jobId,
        });
    } catch (error) {
        console.error(`Failed to log activity: ${error.message}`);
    }
};

module.exports = { logActivity };
