const mongoose = require('mongoose');


const wardSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    inecCode: {
        type: String,
        unique: true,
        sparse: true
    },
    lga: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LGA',
        required: true
    }
}, { timestamps: true });

wardSchema.index(
    { name: 1, lga: 1 },
    { unique: true }
);


module.exports = mongoose.model('Ward', wardSchema);