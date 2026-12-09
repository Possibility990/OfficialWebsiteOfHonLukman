const express = require('express')
const router = express.Router()

const  {
getResultSummary,
getResultForAllLgas,
getResultSummaryForSingleLga,
getResultSummaryForAllWards,
getResultSummaryForASingleWard
} = require('../controller/resultSummary')


router.route('/:contestId/result-summaries')
.get(getResultSummary)

router.route('/:contestId/result-summaries/lgas')
.get(getResultForAllLgas)

router.route('/:contestId/result-summaries/lga/:lgaId')
.get(getResultSummaryForSingleLga)

router.route('/:contestId/result-summaries/wards')
.get(getResultSummaryForAllWards)

router.route('/:contestId/result-summaries/ward/:wardId')
.get(getResultSummaryForASingleWard)

module.exports = router