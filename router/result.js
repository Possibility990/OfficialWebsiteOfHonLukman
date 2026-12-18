const express = require('express')
const router = express.Router()


const {
    protect,
    authorize

} = require('../middleware/auth')

const {
createResult,
getResultByContest,
updateResult,
deleteResult,
getAdminResultOverview

} = require('../controller/result')



router.route('/')
.post(protect, authorize('media', 'admin'), createResult)
.get(getResultByContest)

router.route('/:resultId')
.put(protect, authorize('admin'), updateResult)
.delete(protect, authorize('admin'), deleteResult)

router.route('/admin/:contestId')
.get(protect, authorize('admin'), getAdminResultOverview)

module.exports = router