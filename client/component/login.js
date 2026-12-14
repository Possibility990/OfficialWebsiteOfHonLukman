
import newsAPI from "../services/newsAPI";
import Utility from "./utils";

class Login {
    constructor(global) {
        this._global = global;
        this._loginForm = document.querySelector("#login-form");
        this._utils = new Utility();
        this._isSubmitting = false;

        if (!this._loginForm) {
            throw new Error("Login form not found");
        }

        this._loginForm.addEventListener(
            "submit",
            this._handleSubmit.bind(this)
        );
    }

    async _handleSubmit(e) {
        e.preventDefault();

        // Prevent duplicate login requests
        if (this._isSubmitting) return;

        const formData = new FormData(this._loginForm);
        const data = Object.fromEntries(formData.entries());

        const email = data.email?.trim();
        const password = data.password;

        // Validate inputs
        if (!email || !password) {
            alert("Please enter your email and password.");
            return;
        }

        if (password.length < 6) {
            alert("Password must be at least 6 characters.");
            return;
        }

        try {
            this._isSubmitting = true;
            this._utils.showSpinner();

            const response = await newsAPI.postNews(
                { email, password },
                "auth/login",
                this._global
            );

            const token = response.data?.token;

            if (!token) {
                throw new Error("Authentication token was not returned.");
            }

            sessionStorage.setItem("token", token);

            this._loginForm.reset();

            window.location.assign("submit-result.html");

        } catch (err) {
            console.error("Login error:", err);

            const message = err.response?.data?.message;

            if (err.response) {
                alert("Incorrect email or password.");
                console.log(err)
            } else {
                alert("Unable to connect to the server. Please try again.");
            }

        } finally {
            this._isSubmitting = false;
            this._utils.removeSpinner();
        }
    }
}

export default Login;
