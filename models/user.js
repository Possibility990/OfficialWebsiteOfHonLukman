const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const UserSchema = new mongoose.Schema({
    name:{
        type:String,
        required:[true, 'please insert a name']
    },

       email:{
        type:String,
        require:[true, 'Please add an email'],
        unique:true,
        match:[/^\S+@\S+\.\S+$/, 'Please add a valid email']
    },

    role:{
        type:String,
        enum:['media', 'user'],
        default:'user'
    },

    password:{
        type:String,
        required:['true', 'Please add a password'],
        minlength:6,
        select:false
    },

    resetPasswordToken:String,
    resetPasswordExpire:Date,

    createdAt:{
        type:Date,
        default:Date.now()
    }
})


// Harsh password
UserSchema.pre('save', async function(next){
if(!this.isModified('password')){
   return 
}

const salt = await bcrypt.genSalt(10)

this.password = await bcrypt.hash(this.password, salt)

})

// create jwt token
UserSchema.methods.getSignedJwtToken = function(){
    return jwt.sign({id:this._id}, process.env.JWT_SECRET, {expiresIn: process.env.JWT_EXPIRE})
}

// Verify password when user tries to login
UserSchema.methods.matchPassword = async function(enteredPassword){
    return await bcrypt.compare(enteredPassword, this.password)
}


module.exports = mongoose.model('User', UserSchema)