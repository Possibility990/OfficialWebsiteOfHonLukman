import newsAPI from "../services/newsAPI";
import Utility from "./utils";
const utils = new Utility()


class Login{
    constructor(global){
        this._global = global
        this._loginForm = document.querySelector('#login-form')
        this._loginForm.addEventListener('submit', this._addEventListerner.bind(this))
    }

    async _addEventListerner(e){
        e.preventDefault()
        const formData = new FormData(this._loginForm)
            const data = Object.fromEntries(formData.entries())

            const {email, password} = data
            
            if(!email && !password){
                alert("Please, input email or password")
                return
            }else if(password.length < 6){
                alert("password can not be lesser than 6")
                return
            }

            try{
                utils.showSpinner()
                const response = await newsAPI.postNews(
                data,
                'auth/login',
                this._global
            );

                sessionStorage.setItem('token', response.data.token);
                this._loginForm.reset()
                window.location.href = 'submit-result.html'
                alert('Signed in')

            }catch(err){
               const message = err.response.data.message.toLowerCase();
                
           return alert(
                message.includes('user not found')
                    ? 'Incorrect password or email'
                    : 'Incorrect password or email'
            );
            
            }finally{
                utils.removeSpinner()
            }


    }



}

export default  Login