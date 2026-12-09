const PollingUnit = require('../models/PolinUnit');




exports.getPollingUnitsByWard = async (req, res, next) => {
    const { ward } = req.query;

    const pollingUnits = await PollingUnit.find({ ward })
        .select('name code')
        .sort({ name: 1 });

    res.status(200).json({
        success: true,
        count: pollingUnits.length,
        data: pollingUnits
    });
};