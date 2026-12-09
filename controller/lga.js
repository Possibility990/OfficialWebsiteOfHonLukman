const LGA = require('../models/LGA');

exports.getLGAs = async (req, res) => {
    const lgas = await LGA.find()
        .select('name code')
        .sort({ name: 1 });

    res.status(200).json({
        success: true,
        count: lgas.length,
        data: lgas
    });
};