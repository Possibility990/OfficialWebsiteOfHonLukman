const express = require('express')
const router = express.Router()

const {
    protect,
    authorize
} = require('../middleware/auth')


const {
getCandidatesByContest,
createCandidate
} = require('../controller/candidate')


router.route('/')
.get(getCandidatesByContest)
.post(protect, authorize('admin'), createCandidate)

module.exports = router