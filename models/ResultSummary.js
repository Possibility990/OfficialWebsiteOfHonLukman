

const mongoose = require('mongoose');



const resultSummarySchema = new mongoose.Schema({

    contest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Contest',
        required: true
    },

    level: {
        type: String,
        enum: ['ward', 'lga'],
        required: true
    },

    ward: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ward'
    },

    lga: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LGA',
        required: true
    },

    candidateTotals: [{
        _id: false,
        candidate: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Candidate',
            required: true
        },
        votes: {
            type: Number,
            default: 0
        }
    }],

    registeredVoters: {
        type: Number,
        default: 0
    },

    accreditedVoters: {
        type: Number,
        default: 0
    },

    rejectedVotes: {
        type: Number,
        default: 0
    },

    validVotes: {
        type: Number,
        default: 0
    },

    totalVotesCast: {
        type: Number,
        default: 0
    },

    pollingUnitsReported: {
        type: Number,
        default: 0
    },

    totalPollingUnits: {
        type: Number,
        default: 0
    },

    pollingUnitsOutstanding: {
        type: Number,
        default: 0
    }

}, { timestamps: true });

// One summary per ward per contest
resultSummarySchema.index(
    { contest: 1, ward: 1 },
    {
        unique: true,
        partialFilterExpression: { level: 'ward' }
    }
);

// One summary per LGA per contest
resultSummarySchema.index(
    { contest: 1, lga: 1 },
    {
        unique: true,
        partialFilterExpression: { level: 'lga' }
    }
);

module.exports = mongoose.model(
    'ResultSummary',
    resultSummarySchema
);
