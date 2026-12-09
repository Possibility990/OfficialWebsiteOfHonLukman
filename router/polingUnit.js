const express = require('express')
const router = express.Router()

const {
    getPollingUnitsByWard
} = require('../controller/polingUnit')

router.route('/')
.get(getPollingUnitsByWard)


module.exports = router