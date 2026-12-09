const express = require('express')
const router = express.Router()

const {
    getLGAs
} = require('../controller/lga')

// auth middle ware

const {
protect,
authorize
} = require('../middleware/auth')

router.route('/')
.get(getLGAs)

module.exports = router