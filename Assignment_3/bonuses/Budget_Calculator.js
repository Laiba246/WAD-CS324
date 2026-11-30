// Bonus Task: Extra individual feature: 50/30/20 monthly budget calculator.

document.addEventListener("DOMContentLoaded", function () {
    const incomeInput = document.querySelector("#bonus-income");
    const calculateButton = document.querySelector("#calculate-budget");
    const message = document.querySelector("#bonus-message");
    const results = document.querySelector("#budget-results");

    calculateButton.addEventListener("click", function () {
        const income = parseFloat(incomeInput.value);

        if (incomeInput.value === "" || isNaN(income) || !isFinite(income) || income <= 0) {
            message.textContent = "Please enter a valid income greater than zero.";
            results.hidden = true;
        } else {
            const needs = income * 0.50;
            const wants = income * 0.30;
            const future = income * 0.20;

            document.querySelector("#needs-result").textContent = "Rs. " + needs;
            document.querySelector("#wants-result").textContent = "Rs. " + wants;
            document.querySelector("#future-result").textContent = "Rs. " + future;

            message.textContent = "Your monthly income has been divided into three budget categories.";
            results.hidden = false;
        }
    });
});
