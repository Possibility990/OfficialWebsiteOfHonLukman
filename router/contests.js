const express = require('express')
const router = express.Router()


const {
    getContests
} = require('../controller/contest')


router.route('/')
.get(getContests)

module.exports = router