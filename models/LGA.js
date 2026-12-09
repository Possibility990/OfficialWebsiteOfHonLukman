const mongoose = require('mongoose');

const lgaSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    constituency: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Constituency',
        required: true
    }
}, { timestamps: true });

lgaSchema.index(
    { name: 1, constituency: 1 },
    { unique: true }
);

module.exports = mongoose.model('LGA', lgaSchema);