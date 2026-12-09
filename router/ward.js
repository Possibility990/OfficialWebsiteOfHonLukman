const express  = require('express')

const router = express.Router()

const {
    getWardsByLGA
} = require('../controller/ward')


router.route('/')
.get(getWardsByLGA)

module.exports = router