// Individual form validation: Financial Goal Readiness Assessment.

document.addEventListener("DOMContentLoaded", function () {
    const form = document.querySelector("#goal-readiness-form");
    const nameInput = document.querySelector("#full-name");
    const emailInput = document.querySelector("#email");
    const phoneInput = document.querySelector("#phone");
    const postalInput = document.querySelector("#postal-code");
    const titleInput = document.querySelector("#goal-title");
    const categoryInput = document.querySelector("#goal-category");
    const targetInput = document.querySelector("#target-amount");
    const currentInput = document.querySelector("#current-savings");
    const monthlyInput = document.querySelector("#monthly-saving");
    const timeframeGroup = document.querySelector("#timeframe-group");
    const timeframeOptions = document.querySelectorAll('input[name="timeframe"]');
    const confirmInput = document.querySelector("#confirm-details");
    const confirmGroup = document.querySelector("#confirm-group");
    const message = document.querySelector("#form-message");
    const result = document.querySelector("#goal-result");

    // These patterns check an email, a Pakistani mobile number and a 5-digit postal code.
    const emailPattern = /^(.+)@([^\.].*)\.([a-z]{2,})$/i;
    const phonePattern = /^03\d{9}$/;
    const postalPattern = /^\d{5}$/;

    // Check if the entered value is a number.
    function isNumeric(value) {
        return !isNaN(parseFloat(value)) && isFinite(value);
    }

    // Show an error beside a field and add its error class.
    function showError(input, text) {
        input.classList.add("input-error");
        input.classList.remove("input-valid");
        document.querySelector("#" + input.id + "-error").textContent = text;
        return false;
    }

    // Remove an error and mark the field as valid.
    function showValid(input) {
        input.classList.remove("input-error");
        input.classList.add("input-valid");
        document.querySelector("#" + input.id + "-error").textContent = "";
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
            return showError(emailInput, "Enter an email in the format name@example.com.");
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

    function validatePostalCode() {
        if (postalInput.value.trim() === "") {
            return showError(postalInput, "Please enter your postal code.");
        }
        if (!postalPattern.test(postalInput.value)) {
            return showError(postalInput, "Postal code must contain exactly 5 digits.");
        }
        return showValid(postalInput);
    }

    function validateTitle() {
        if (titleInput.value.trim() === "") {
            return showError(titleInput, "Please enter the name of your savings goal.");
        }
        return showValid(titleInput);
    }

    function validateCategory() {
        if (categoryInput.value === "") {
            return showError(categoryInput, "Please select a goal category.");
        }
        return showValid(categoryInput);
    }

    function validateTarget() {
        const value = targetInput.value;
        if (value === "") {
            return showError(targetInput, "Please enter your target amount.");
        }
        if (!isNumeric(value) || parseFloat(value) <= 0) {
            return showError(targetInput, "Target amount must be greater than zero.");
        }
        return showValid(targetInput);
    }

    function validateCurrentSavings() {
        const value = currentInput.value;
        if (value === "") {
            return showError(currentInput, "Please enter your current savings. Enter 0 if you have none.");
        }
        if (!isNumeric(value) || parseFloat(value) < 0) {
            return showError(currentInput, "Current savings cannot be negative.");
        }
        return showValid(currentInput);
    }

    function validateMonthlySaving() {
        const value = monthlyInput.value;
        if (value === "") {
            return showError(monthlyInput, "Please enter how much you can save each month.");
        }
        if (!isNumeric(value) || parseFloat(value) <= 0) {
            return showError(monthlyInput, "Monthly savings must be greater than zero.");
        }
        return showValid(monthlyInput);
    }

    function validateTimeframe() {
        const selected = document.querySelector('input[name="timeframe"]:checked');
        if (selected === null) {
            timeframeGroup.classList.add("input-error");
            document.querySelector("#timeframe-error").textContent = "Please choose a target time.";
            return false;
        }
        timeframeGroup.classList.remove("input-error");
        document.querySelector("#timeframe-error").textContent = "";
        return true;
    }

    function validateConfirmation() {
        if (!confirmInput.checked) {
            confirmGroup.classList.add("input-error");
            document.querySelector("#confirm-details-error").textContent = "Please confirm that your estimates are correct.";
            return false;
        }
        confirmGroup.classList.remove("input-error");
        document.querySelector("#confirm-details-error").textContent = "";
        return true;
    }

    // Run the correct validation function for the field that changed.
    function validateField(field) {
        if (field.id === "full-name") {
            validateName();
        } else if (field.id === "email") {
            validateEmail();
        } else if (field.id === "phone") {
            validatePhone();
        } else if (field.id === "postal-code") {
            validatePostalCode();
        } else if (field.id === "goal-title") {
            validateTitle();
        } else if (field.id === "goal-category") {
            validateCategory();
        } else if (field.id === "target-amount") {
            validateTarget();
        } else if (field.id === "current-savings") {
            validateCurrentSavings();
        } else if (field.id === "monthly-saving") {
            validateMonthlySaving();
        }
    }

    const fields = [nameInput, emailInput, phoneInput, postalInput, titleInput,
        categoryInput, targetInput, currentInput, monthlyInput];

    // Focus, blur and change events provide feedback while the form is being filled.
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

    timeframeOptions.forEach(function (option) {
        option.addEventListener("change", validateTimeframe);
    });

    confirmInput.addEventListener("change", validateConfirmation);

    // Create the result with DOM elements instead of inserting an HTML string.
    function showGoalResult() {
        const target = parseFloat(targetInput.value);
        const saved = parseFloat(currentInput.value);
        const monthly = parseFloat(monthlyInput.value);
        const selectedTime = document.querySelector('input[name="timeframe"]:checked');
        const monthsAllowed = parseInt(selectedTime.value);
        const monthsNeeded = Math.ceil((target - saved) / monthly);

        result.textContent = "";
        const heading = document.createElement("h2");
        heading.textContent = "Your goal readiness result";
        result.appendChild(heading);

        const goalLine = document.createElement("p");
        goalLine.textContent = "Goal: " + titleInput.value + " (" + categoryInput.value + ")";
        result.appendChild(goalLine);

        const amountLine = document.createElement("p");
        amountLine.textContent = "Remaining amount: Rs. " + Math.max(0, target - saved).toFixed(0);
        result.appendChild(amountLine);

        const timeLine = document.createElement("p");
        if (saved >= target) {
            timeLine.textContent = "You have already saved enough to reach this goal.";
        } else if (monthsNeeded <= monthsAllowed) {
            timeLine.textContent = "At this monthly saving amount, you can reach the goal within your selected " + monthsAllowed + " months.";
        } else {
            timeLine.textContent = "You may need about " + monthsNeeded + " months. Your selected target is " + monthsAllowed + " months.";
        }
        result.appendChild(timeLine);
        result.hidden = false;
    }

    // Stop the normal submission and validate every field before showing the result.
    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const validName = validateName();
        const validEmail = validateEmail();
        const validPhone = validatePhone();
        const validPostal = validatePostalCode();
        const validTitle = validateTitle();
        const validCategory = validateCategory();
        const validTarget = validateTarget();
        const validCurrent = validateCurrentSavings();
        const validMonthly = validateMonthlySaving();
        const validTime = validateTimeframe();
        const validConfirm = validateConfirmation();

        if (validName && validEmail && validPhone && validPostal && validTitle &&
            validCategory && validTarget && validCurrent && validMonthly &&
            validTime && validConfirm) {
            showGoalResult();
            message.textContent = "Your form passed all validation checks.";
            alert("Your goal details are valid. Your readiness result is shown below the form.");
        } else {
            result.hidden = true;
            message.textContent = "Please correct the highlighted fields.";
            alert("Some details are missing or invalid. Please check the highlighted fields.");

            const firstInvalidField = form.querySelector(".input-error");
            if (firstInvalidField) {
                const firstControl = firstInvalidField.querySelector("input, select");
                if (firstControl) {
                    firstControl.focus();
                } else if (firstInvalidField.focus) {
                    firstInvalidField.focus();
                }
            }
        }
    });
});
