
import newsAPI from "../services/newsAPI"
import Utility from "./utils"
const utils = new Utility()




class Signup{
    constructor(global){
        this.global = global
        this._signUpForm = document.querySelector('#sign-up-form')
        this._signUpForm.addEventListener('submit', this._addEventListener.bind(this)) 
       
        
    }

    async _addEventListener(e){
        e.preventDefault()
    
        const formData = new FormData(this._signUpForm) 
    
        const password = this._signUpForm.elements.password.value
        const data = Object.fromEntries(formData.entries());

const { confirmPassword, ...userData } = data;

     if(password !== confirmPassword){
        alert('password does not match')
        return
     }
        try{
         
            utils.showSpinner()
        
        await newsAPI.postNews(userData, 'auth/register', this.global)


       
        utils.removeSpinner()
        this._signUpForm.reset()
        alert('Account Created Successfully')
        }catch(err){
            const message = err.response?.data?.err
                if(message.startsWith('E11000')){
                    alert('User already exist')
                }
    
        }finally{
            utils.removeSpinner()
        }
      
    }
}

export default Signup