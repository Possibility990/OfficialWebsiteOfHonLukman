const ResultSummary = require('../models/ResultSummary')



//@get Result summary for both lga, and ward for particular contest
//@route api/contestId/result-summaries
//Public

exports.getResultSummary = async(req, res, next) => {
    
    try{
        
        const result = await ResultSummary.find({contest:req.params.contestId})
                        .populate({
                            path:'ward',
                            select:'name inecCode'
                        })
                        .populate({
                            path:'contest',
                            select:'name office'
                        })
                        .populate({
                            path:'lga',
                            select:'name'
                        })
                        .populate({
                            path:'candidateTotals.candidate'
                        })
                        

        res.status(200).json({success:true, data:result})

    }catch(err){
        console.log(err)
    }
}


//@desc Get result for all local government for a particular contest
//@route api/contest/contestId/result-smaaries/lgas
//@access public

exports.getResultForAllLgas = async(req, res, next) =>{

    try{
    const {contestId} = req.params

    const result = await ResultSummary.find({
        contest:contestId,
        level:'lga'
    })
    .populate({
        path:'lga',
        select: "name"
    })
    .populate({
        path:'contest',
        select:'name office'
    })
    .populate({
            path:'candidateTotals.candidate',
            select: 'name party partyAbbreviation'
        })

    res.status(200).json({success:true, data:result})

    }catch(err){
        console.log(err)
        res.status(500).json({success:false, message:"Something went wrong"})

    }

}

//@desc Get result summary for a singl lga
// @route /api/contest/contestId/result-summaries/lga/lgaId
//@access public


exports.getResultSummaryForSingleLga = async(req, res, next) =>{
    const {contestId, lgaId} = req.params

    try{
        const result = await ResultSummary.find({
            contest:contestId,
            level:'lga',
            lga:lgaId
        })
        .populate({
            path:'lga',
            select:'name'
        })
        .populate({
            path:'contest',
            name:"name office"
        })

        res.status(200).json({success:true, data:result})
        
    }catch(err){
        console.log(err)
        res.status(500).json({success:false, message:"something went wrong"})
    }

}

//@desc get result summary for all wards
//@route api/contest/contestId/result-summary/wards
// public

exports.getResultSummaryForAllWards = async(req, res, next) =>{
    const {contestId} = req.params

    try{
        const result = await ResultSummary.find({
            contest:contestId,
            level:'ward'
        })
        .populate({
            path:'ward',
            select:'name'
        })
        .populate({
            path:'contest',
            select:'name office'
        })

        res.status(200).json({success:true, data:result})


    }catch(err){
        console.log(err)
        res.status(500).json({success:false, message:"something went wrong"})
    }
}


//@desc get result summary for single ward
//@route api/contest/contestId/result-summary/ward/wardId
// public
exports.getResultSummaryForASingleWard = async(req, res, next) => {
    const {contestId, wardId} = req.params

    try{
        const result = await ResultSummary.find({
            contest:contestId,
            level:'ward',
            ward:wardId
        })
        .populate({
            path:'ward',
            select:'name'
        })
        .populate({
            path:'contest',
            select:'name office'
        })
        
        res.status(200).json({success:true, data:result})

    }catch(err){
        console.log(err)
        res.status(200).json({success:true, message:"Something went wrong"})
    }
}

