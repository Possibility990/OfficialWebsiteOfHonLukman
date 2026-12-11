
import newsAPI from "../services/newsAPI";
import Utility from "./utils";

class Signup {
    constructor(global) {
        this._global = global;
        this._signUpForm = document.querySelector("#sign-up-form");
        this._utils = new Utility();
        this._isSubmitting = false;

        if (!this._signUpForm) {
            throw new Error("Signup form not found");
        }

        this._signUpForm.addEventListener(
            "submit",
            this._handleSubmit.bind(this)
        );
    }

    async _handleSubmit(e) {
        e.preventDefault();

        if (this._isSubmitting) return;

        const formData = new FormData(this._signUpForm);
        const data = Object.fromEntries(formData.entries());

        const { password, confirmPassword, ...userData } = data;

        if (!userData.email?.trim() || !password || !confirmPassword) {
            alert("Please complete all required fields.");
            return;
        }

        if (password.length < 6) {
            alert("Password must be at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        // Normalize email without modifying the password.
        userData.email = userData.email.trim();

        try {
            this._isSubmitting = true;
            this._utils.showSpinner();

            await newsAPI.postNews(
                { ...userData, password },
                "auth/register",
                this._global
            );

            this._signUpForm.reset();

            alert("Account created successfully.");

        } catch (err) {
            console.error("Signup error:", err);

            const errorData = err.response?.data;
            const message = String(
                errorData?.message ||
                errorData?.err?.message ||
                errorData?.err ||
                ""
            );

            const isDuplicate =
                err.response?.data?.code === 11000 ||
                err.response?.data?.err?.code === 11000 ||
                message.includes("E11000");

            if (isDuplicate) {
                alert("An account with these details already exists.");
            } else if (err.response) {
                alert(
                    errorData?.message ||
                    "Unable to create account. Please check your details."
                );
            } else {
                alert("Unable to connect to the server. Please try again.");
            }

        } finally {
            this._isSubmitting = false;
            this._utils.removeSpinner();
        }
    }
}

export default Signup;
