
const mongoose = require('mongoose');

const ResultSummary = require('./ResultSummary');
const PollingUnit = require('./PolinUnit');
const Ward = require('./Ward');

const resultSchema = new mongoose.Schema({
    contest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Contest',
        required: true
    },
    pollingUnit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PollingUnit',
        required: true
    },
    candidateResults: [{
        _id: false,
        candidate: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Candidate',
            required: true
        },
        votes: {
            type: Number,
            min: 0,
            default: 0
        }
    }],
    accreditedVoters: {
        type: Number,
        min: 0,
        default: 0
    },
    registeredVoters: {
        type: Number,
        min: 0,
        default: 0
    },
    rejectedVotes: {
        type: Number,
        min: 0,
        default: 0
    },
    submittedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

resultSchema.index(
    { contest: 1, pollingUnit: 1 },
    { unique: true }
);


//static method calcuate summary

resultSchema.statics.calculateSummary = async function(result) {

    // Find the polling unit
    const pollingUnit = await PollingUnit.findById(result.pollingUnit);

    if (!pollingUnit) {
        throw new Error('Polling unit not found');
    }

    // Find the ward
    const ward = await Ward.findById(pollingUnit.ward);

    if (!ward) {
        throw new Error('Ward not found');
    }

    // Get geographical IDs
    const wardId = ward._id;
    const lgaId = ward.lga;

    if (!lgaId) {
        throw new Error('Ward has no associated LGA');
    }


    // reausable aggregation

    const calculateLevelSummary = async (level, locationId, pollingUnitIds) => {

        // Calculate candidate vote totals
        const candidateResults = await this.aggregate([
            {
                $match: {
                    contest: result.contest,
                    pollingUnit: {
                        $in: pollingUnitIds
                    }
                }
            },
            {
                $unwind: '$candidateResults'
            },
            {
                $group: {
                    _id: '$candidateResults.candidate',
                    votes: {
                        $sum: '$candidateResults.votes'
                    }
                }
            }
        ]);

        // Calculate voter and polling-unit statistics
        const statsResults = await this.aggregate([
            {
                $match: {
                    contest: result.contest,
                    pollingUnit: {
                        $in: pollingUnitIds
                    }
                }
            },
            {
                $group: {
                    _id: null,

                    registeredVoters: {
                        $sum: '$registeredVoters'
                    },

                    accreditedVoters: {
                        $sum: '$accreditedVoters'
                    },

                    rejectedVotes: {
                        $sum: '$rejectedVotes'
                    },

                    pollingUnitsReported: {
                        $sum: 1
                    }
                }
            }
        ]);

        const stats = statsResults[0] || {
            registeredVoters: 0,
            accreditedVoters: 0,
            rejectedVotes: 0,
            pollingUnitsReported: 0
        };

        // Format candidate totals for ResultSummary
        const candidateTotals = candidateResults.map(item => ({
            candidate: item._id,
            votes: item.votes
        }));

        // Calculate valid votes
        const validVotes = candidateTotals.reduce(
            (total, item) => total + item.votes,
            0
        );

        // Calculate total votes cast
        const totalVotesCast = validVotes + stats.rejectedVotes;

        // Calculate polling-unit statistics
        const totalPollingUnits = pollingUnitIds.length;

        const pollingUnitsOutstanding =
            totalPollingUnits - stats.pollingUnitsReported;

        // Prepare summary filter
        const filter = {
            contest: result.contest,
            level
        };

        if (level === 'ward') {
            filter.ward = locationId;
        } else {
            filter.lga = locationId;
        }

        // Prepare summary data
        const summaryData = {
            contest: result.contest,
            level,
            lga: lgaId,

            candidateTotals,

            registeredVoters: stats.registeredVoters,
            accreditedVoters: stats.accreditedVoters,
            rejectedVotes: stats.rejectedVotes,

            validVotes,
            totalVotesCast,

            pollingUnitsReported: stats.pollingUnitsReported,
            totalPollingUnits,
            pollingUnitsOutstanding
        };

        if (level === 'ward') {
            summaryData.ward = locationId;
        }

        // Save or update summary
        await ResultSummary.findOneAndUpdate(
            filter,
            {
                $set: summaryData
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );
    };


    // Calculate warad summary

    const wardPollingUnitIds = await PollingUnit.find({
        ward: wardId
    }).distinct('_id');

    await calculateLevelSummary(
        'ward',
        wardId,
        wardPollingUnitIds
    );


  //calculate lga summary

    // Find all wards in this LGA
    const wardIds = await Ward.find({
        lga: lgaId
    }).distinct('_id');

    // Find all polling units in the LGA
    const lgaPollingUnitIds = await PollingUnit.find({
        ward: {
            $in: wardIds
        }
    }).distinct('_id');

    await calculateLevelSummary(
        'lga',
        lgaId,
        lgaPollingUnitIds
    );

};


// post save middle ware

resultSchema.post('save', async function(doc) {

    try {

        await doc.constructor.calculateSummary(doc);

    } catch (error) {

        console.error(
            'Result was saved, but summary calculation failed:',
            error
        );

        error.resultWasSaved = true;

        throw error;
    }

});



resultSchema.post("findOneAndUpdate", async function(doc){
    if(!doc) return

    try{
        await this.model.calculateSummary(doc)

    }catch(err){
        console.log('Resulte was saved, but summary calcuation failed:', err)
        err.resultWasSaved = true
    }

})


resultSchema.post('deleteOne',{document:true, query:false}, async function(){
    try{

        await this.constructor.calculateSummary(this)
        console.log(this)

    }catch(err){
        console.log('Result was saved, but summary calculation failed', err)

    }
})





module.exports = mongoose.model('Result', resultSchema);
