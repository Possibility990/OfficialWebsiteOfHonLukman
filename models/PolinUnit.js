const mongoose = require('mongoose');

const pollingUnitSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    code: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    ward: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ward',
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('PollingUnit', pollingUnitSchema);