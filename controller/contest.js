const Contest = require('../models/Contest')
const Constituency = require('../models/Constituency')


//@description get all contest
//@route api/contests
//@access public

exports.getContests = async(req, res, next) => {

   try{
     const contest = await Contest.find()
                    .populate({
                        path:'constituency'
                    })
                    .populate(
                        {path:'election'}
                    )
                    .populate({
                        path:'candidates',
                        select:'name party partyAbbreviation'
                    })

     res.status(200).json({success:true, data:contest})

   }catch(err){
    console.log(err)
    res.status(500).json({success:false, message:"something went wrong"})
   }
    
    
}