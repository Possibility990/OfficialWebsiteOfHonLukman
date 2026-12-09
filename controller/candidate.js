const Candidate = require('../models/Candidate');




//@desc get candidates of a particular contest
exports.getCandidatesByContest = async (req, res) => {
    const { contest } = req.query;

    const candidates = await Candidate.find({ contest })
        .select('name party partyAbbreviation')
        .sort({ name: 1 });

    res.status(200).json({
        success: true,
        count: candidates.length,
        data: candidates
    });
};

exports.createCandidate = async(req, res, next) => {

  try{
     const  candidate = await Candidate.create(req.body)

    if(!candidate){
        return res.status(400).json({success:false, message:"Invalid input"})
    }

    res.status(200).json({success:false, data:candidate})

  }catch(err){
    console.log(err)
    res.status(500).json({success:false, message:"Something went wrong"})
  }

    
}