const Ward = require('../models/Ward');

exports.getWardsByLGA = async (req, res) => {
    
    const { lga } = req.query;
   
    try{

        const wards = await Ward.find({ lga })
            .select('name inecCode')
            .sort({ name: 1 });

        res.status(200).json({
            success: true,
            count: wards.length,
            data: wards
        });
        

    }catch(err){
    console.log(err)
    res.status(500).json({success:false, message:'Something went wrong'})
    }
};