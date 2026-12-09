const mongoose = require('mongoose');

const resultAuditLogSchema = new mongoose.Schema({
    result: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Result',
        required: true
    },
    action: {
        type: String,
        enum: ['created', 'updated', 'verified', 'rejected'],
        required: true
    },
    performedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    previousData: {
        type: mongoose.Schema.Types.Mixed
    },
    newData: {
        type: mongoose.Schema.Types.Mixed
    },
    note: {
        type: String,
        trim: true
    } 
}, { timestamps: true });

module.exports = mongoose.model('ResultAuditLog', resultAuditLogSchema);