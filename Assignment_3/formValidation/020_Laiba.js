//FinSlayy financial profile form.

document.addEventListener("DOMContentLoaded", function () {
    const form = document.querySelector("#financial-profile-form");
    const nameInput = document.querySelector("#full-name");
    const emailInput = document.querySelector("#email");
    const phoneInput = document.querySelector("#phone");
    const incomeInput = document.querySelector("#monthly-income");
    const goalAmountInput = document.querySelector("#goal-amount");
    const goalSelect = document.querySelector("#financial-goal");
    const statusGroup = document.querySelector("#status-group");
    const statusError = document.querySelector("#status-error");
    const statusOptions = document.querySelectorAll('input[name="status"]');
    const formMessage = document.querySelector("#form-message");

    // Regular expressions for checking the format of the email and mobile number.
    const emailPattern = /^(.+)@([^\.].*)\.([a-z]{2,})$/i;
    const phonePattern = /^03\d{9}$/;

    // Check whether a value is a valid number.
    function isNumeric(value) {
        return !isNaN(parseFloat(value)) && isFinite(value);
    }

    // Add the error style and message for an invalid input.
    function showError(input, message) {
        const errorMessage = document.querySelector("#" + input.id + "-error");
        input.classList.add("input-error");
        input.classList.remove("input-valid");
        errorMessage.textContent = message;
        return false;
    }

    // Remove the error and show a valid style.
    function showValid(input) {
        const errorMessage = document.querySelector("#" + input.id + "-error");
        input.classList.remove("input-error");
        input.classList.add("input-valid");
        errorMessage.textContent = "";
        return true;
    }

    function validateName() {
        if (nameInput.value.trim() === "") {
            return showError(nameInput, "Please enter your full name.");
        }
        return showValid(nameInput);
    }

    function validateEmail() {
        if (emailInput.value.trim() === "") {
            return showError(emailInput, "Please enter your email address.");
        }
        if (!emailPattern.test(emailInput.value)) {
            return showError(emailInput, "Please enter a valid email address.");
        }
        return showValid(emailInput);
    }

    function validatePhone() {
        if (phoneInput.value.trim() === "") {
            return showError(phoneInput, "Please enter your mobile number.");
        }
        if (!phonePattern.test(phoneInput.value)) {
            return showError(phoneInput, "Use 11 digits starting with 03, for example 03001234567.");
        }
        return showValid(phoneInput);
    }

    function validateIncome() {
        const income = incomeInput.value;
        if (income === "") {
            return showError(incomeInput, "Please enter your monthly income.");
        }
        if (!isNumeric(income) || parseFloat(income) < 1000) {
            return showError(incomeInput, "Monthly income must be at least Rs. 1,000.");
        }
        return showValid(incomeInput);
    }

    function validateGoalAmount() {
        const amount = goalAmountInput.value;
        if (amount === "") {
            return showError(goalAmountInput, "Please enter your target savings amount.");
        }
        if (!isNumeric(amount) || parseFloat(amount) <= 0) {
            return showError(goalAmountInput, "Target savings amount must be greater than zero.");
        }
        return showValid(goalAmountInput);
    }

    function validateStatus() {
        const selectedStatus = document.querySelector('input[name="status"]:checked');
        if (selectedStatus === null) {
            statusGroup.classList.add("input-error");
            statusError.textContent = "Please select your current status.";
            return false;
        }
        statusGroup.classList.remove("input-error");
        statusError.textContent = "";
        return true;
    }

    function validateGoal() {
        if (goalSelect.value === "") {
            return showError(goalSelect, "Please select your main financial goal.");
        }
        return showValid(goalSelect);
    }

    // Choose the correct validation function for the field that changed.
    function validateField(field) {
        if (field.id === "full-name") {
            validateName();
        } else if (field.id === "email") {
            validateEmail();
        } else if (field.id === "phone") {
            validatePhone();
        } else if (field.id === "monthly-income") {
            validateIncome();
        } else if (field.id === "goal-amount") {
            validateGoalAmount();
        } else if (field.id === "financial-goal") {
            validateGoal();
        }
    }

    const fields = [nameInput, emailInput, phoneInput, incomeInput, goalAmountInput, goalSelect];

    // Focus, blur and change listeners for giving feedback while the form is filled in.
    fields.forEach(function (field) {
        field.addEventListener("focus", function () {
            field.classList.add("field-focused");
        });

        field.addEventListener("blur", function () {
            field.classList.remove("field-focused");
            validateField(field);
        });

        field.addEventListener("change", function () {
            validateField(field);
        });
    });

    // Check the radio group whenever a user selects a different status.
    statusOptions.forEach(function (option) {
        option.addEventListener("change", validateStatus);
    });

    // Stop the normal form submission and check every field first.
    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const nameIsValid = validateName();
        const emailIsValid = validateEmail();
        const phoneIsValid = validatePhone();
        const incomeIsValid = validateIncome();
        const amountIsValid = validateGoalAmount();
        const statusIsValid = validateStatus();
        const goalIsValid = validateGoal();

        if (nameIsValid && emailIsValid && phoneIsValid && incomeIsValid && amountIsValid && statusIsValid && goalIsValid) {
            alert("Your financial profile has been submitted successfully.");
            formMessage.textContent = "The form passed all client-side checks. This demo does not send data to a server.";
            form.reset();

            fields.forEach(function (field) {
                field.classList.remove("input-valid");
                field.classList.remove("input-error");
                field.classList.remove("field-focused");
            });
        } else {
            alert("Please correct the highlighted fields before submitting.");
            formMessage.textContent = "Some fields need correction.";
            const firstInvalidField = form.querySelector(".input-error");
            if (firstInvalidField) {
                firstInvalidField.focus();
            }
        }
    });
});
