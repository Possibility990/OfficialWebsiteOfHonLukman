const express = require('express')
const router = express.Router()

// controller
const {
registerUsers,
login,
getMe
} = require('../controller/auth')

// middlware


const {
protect,
authorize
} = require('../middleware/auth')

router.post('/register', registerUsers)
router.post('/login', login)
router.get('/me',protect, authorize('admin'), getMe)



module.exports = router