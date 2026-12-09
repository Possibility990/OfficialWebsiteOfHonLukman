const User = require('../models/user')
const jwt = require('jsonwebtoken')


exports.protect = async(req, res, next) => {
    let token

    if(req.headers.authorization && req.headers.authorization.startsWith('Bearer ')){
        token = req.headers.authorization.split(' ')[1]
    }
    

        if(!token){
    res.status(401).json({success:false, data:'Token not found'})
    return
    }

    try{
      
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        // fetch the id from the decoded token
        const {id} = decoded
     
        req.user = await User.findById(id)

        if(!req.user){
           return res.status(401).json({success:false, message:'Not authorized to access this route'})
            
        }
    
    }catch(err){
      return res.status(401).json({success:false, message:'You are not authorized to access this  route'})
    }

    next()
}


exports.authorize = (...roles) => {
    return (req, res, next) =>{
        if(!roles.includes(req.user.role)){
           return res.status(403).json({success:false, message:'You are not authorize to access this route'})
        }
        next()
    }

    
}