const mongoose = require('mongoose')
const Result  = require('../models/Result')
const { pollingUnits } = require('nigeria-inec-geo')
const PollingUnit = require('../models/PolinUnit')
const Contest = require('../models/Contest')
const Candidates = require('../models/Candidate')
const Election = require('../models/Election')

// @des post request
// route api/auth/result
// access private

exports.createResult = async (req, res, next) => {

    const {
        pollingUnit,
        contest,
        candidateResults,
        accreditedVoters,
        registeredVoters,
        rejectedVotes
    } = req.body

    try {
        const submittedBy = req.user._id

        if (!submittedBy) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            })
        }

        // Validate contest and polling unit IDs
        if (
            !mongoose.isValidObjectId(req.body.contest) ||
            !mongoose.isValidObjectId(req.body.pollingUnit)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid input'
            })
        }

        // Validate candidateResults
        if (!Array.isArray(candidateResults) || candidateResults.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Candidate results must be a non-empty array'
            })
        }

        // Confirm polling unit exists
        const pollingUnitCheck = await PollingUnit.findById(req.body.pollingUnit)

        // Confirm contest exists
        const contestCheck = await Contest.findById(req.body.contest)
     

        if (!pollingUnitCheck || !contestCheck) {
            return res.status(404).json({
                success: false,
                message: 'Contest or polling unit not found'
            })
        }

        // Validate candidate IDs
        const validCandidateIds = candidateResults.every(item =>
            item && mongoose.isValidObjectId(item.candidate)
        )

        if (!validCandidateIds) {
            return res.status(400).json({
                success: false,
                message: 'Invalid candidate ID'
            })
        }

        // Extract candidate IDs
        const candidateIds = candidateResults.map(item => item.candidate)

        // Find matching candidates
        const candidates = await Candidates.find({
            _id: { $in: candidateIds }
        })

        // Confirm all submitted IDs exist
        if (candidates.length !== candidateIds.length) {
            return res.status(400).json({
                success: false,
                message: 'One or more submitted candidate IDs were not found'
            })
        }

        // Create result
        const result = new Result({
            contest,
            pollingUnit,
            candidateResults,
            accreditedVoters,
            registeredVoters,
            rejectedVotes,
            submittedBy
        })

        const savedResult = await result.save()

        return res.status(201).json({
            success: true,
            data: savedResult
        })

    } catch (err) {
        console.log(err)

        if (err.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'A result has already been submitted for this polling unit'
            })
        }

        return res.status(500).json({
            success: false,
            message: 'Something went wrong'
        })
    }
}



//desc get result by contest
// route api/result?contest=contestId
// access public

exports.getResultByContest = async (req, res, next) =>{
    try{
        console.log(mongoose.modelNames());
      const  result = await Result.find({contest:req.query.contest})
      .populate({
        path:'contest',
        populate:{
            path:"election"
        }
       
      })
      .populate({
        path:'pollingUnit',
        select:"name ward code",
        populate:{
            path:"ward",
            select:"name",
            populate:{
                path:'lga',
                select:'name'
            }
        }
      })
      .populate({
        path:'submittedBy',
        select:'name email role'
      })

      if(result.length === 0){
        return res.status(404).json({success:false, message:"Result not found"})
      }

      res.status(200).json({success:true, message:result})
    }catch(err){
        console.log(err)
        return res.status(500).json({success:false, message:'Something went wrong'})

    }
}


// @desc Update polling Unit result
//@route /api/result/:resultId
//@access private

exports.updateResult = async(req, res, next) => {
    // check if result exist
    try{
        console.log(req.params.resultId)
        const result = await Result.findById(req.params.resultId)
        if(!result){
            return res.status(400).json({success:false, message:"Result not found"})
        }

       const updatedResult = await Result.findByIdAndUpdate(req.params.resultId, req.body, {new:true, runValidators:true})

       

            res.status(200).json({success:true, data:updatedResult})

    }catch(err){
        console.log(err)
        res.status(500).json({success:false, message:"Somthing went wrong"})

    }

}


// @desc delete polling Unit result
//@route /api/result/:resultId
//@access private


exports.deleteResult = async(req, res, next) => {
    console.log(req.params.resultId)
  
    try{
  const result = await Result.findById(req.params.resultId)

    if(!result){
        return res.status(404).json({success:false, message: 'result not found'})
    }

    await result.deleteOne()

    res.status(200).json({success:true, data:[]})

    
    }catch(err){

        console.log(err)

        res.status(500).json({success:false, message:"Somthing went wrong"})

    }
}

