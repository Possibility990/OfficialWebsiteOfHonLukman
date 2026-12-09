const mongoose = require('mongoose');

const contestSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    office: {
        type: String,
        required: true,
        default: 'House of Representatives'
    },
    election: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Election',
        required: true
    },
    constituency: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Constituency',
        required: true
    }

   
}, { timestamps: true, toJSON:{virtuals:true},
    toObject:{virtuals:true} })


;

contestSchema.index(
    { election: 1, constituency: 1, office: 1 },
    { unique: true }
);

contestSchema.virtual('candidates', {
    ref: 'Candidate',
    localField: '_id',
    foreignField: 'contest'
});

module.exports = mongoose.model('Contest', contestSchema);