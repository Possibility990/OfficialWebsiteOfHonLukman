const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    party: {
        type: String,
        required: true,
        trim: true
    },
    partyAbbreviation: {
        type: String,
        required: true,
        trim: true,
        uppercase: true
    },
    contest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Contest',
        required: true
    }
}, { timestamps: true });

candidateSchema.index(
    { name: 1, contest: 1 },
    { unique: true }
);

module.exports = mongoose.model('Candidate', candidateSchema);