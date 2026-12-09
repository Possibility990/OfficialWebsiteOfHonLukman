const User = require('../models/user')

// @desc Rgeister User
// @route api/auth/register
//@access Public


exports.registerUsers = async (req, res, next) => {

    const {name, role, email, password} = req.body

 try{

       const user = await User.create({
        name,
        email,
        role,
        password

    })
   //  res.status(200).json({success:true, data:user})
    sendTokenResponse(user, 200, res)
 }catch(err){
    res.status(404).json({err:err.message})
 }

}

// @desc Rgeister User
// @route api/auth/login
//@access Public


exports.login = async(req, res, next) => {
   const {email, password} = req.body

   if(!email || !password){
      res.status(400).json({success:false, message:"Please input email or password"})
      return
   }

   const user =  await User.findOne({email}).select("+password")

   if(!user){
      res.status(404).json({sucess:false, message:"User not found"})
      return
   }  

   const isMatch = await user.matchPassword(password)

     if(!isMatch){
      res.status(404).json({sucess:false, message:"Incorrect password"})
      return
   }

   sendTokenResponse(user, 200, res)
}

// @desc Get loged in  User
// @route api/auth/me
//@access private (Only admin)

exports.getMe = async(req, res, next) =>{

   try{

      const user = await User.findById(req.user.id)

      if(!user){
         return res.status(404).json({success:false, message:"User not found"})
      }

     res.status(200).json({success:true, data:user})

   }catch(err){
      console.log(err)
      return res.status(401).json({success:false, message:"Something went wrong"})

   }
}



const sendTokenResponse = (user, statusCode, res) =>{
    const token = user.getSignedJwtToken()

    const options = {
        expires: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000),
        httpOnly:true
    }

     res
     .status(statusCode)
     .cookie('token', token, options)
     .json({
        success:true,
        token
     })

}


