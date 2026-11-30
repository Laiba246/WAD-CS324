// JavaScript for dynamically displaying and adding financial goals.

document.addEventListener("DOMContentLoaded", function () {
    // Each goal is stored as an object inside this array.
    const goals = [
        { name: "Washing Machine", saved: 72000, target: 120000, date: "31 Dec 2026", monthly: 19000 },
        { name: "Laptop", saved: 40000, target: 100000, date: "15 Feb 2027", monthly: 15000 },
        { name: "Vacation", saved: 25000, target: 150000, date: "30 Jun 2027", monthly: 15000 }
    ];

    // Investment information is also kept in an array of objects.
    const investments = [
        { type: "Emergency fund", risk: "Low", amount: 20000 },
        { type: "Conservative", risk: "Low", amount: 15000 },
        { type: "Balanced", risk: "Medium", amount: 10000 }
    ];

    const goalList = document.querySelector("#goal-list");
    const investmentList = document.querySelector("#investment-list");
    const addGoalForm = document.querySelector("#add-goal-form");
    const goalMessage = document.querySelector("#goal-message");

    // Create the goal cards by mapping each goal object to a DOM element.
    function renderGoals() {
        goalList.textContent = "";

        const goalCards = goals.map((goal) => {
            const card = document.createElement("article");
            card.className = "card goal-card";

            const heading = document.createElement("h2");
            heading.textContent = goal.name;

            const amount = document.createElement("p");
            amount.className = "goal-amount";
            amount.textContent = "Rs. " + goal.saved + " / Rs. " + goal.target;

            const progressBar = document.createElement("div");
            progressBar.className = "bar";

            const progressFill = document.createElement("div");
            progressFill.className = "bar-fill";
            const progress = Math.round((goal.saved / goal.target) * 100);
            progressFill.style.width = progress + "%";
            progressBar.appendChild(progressFill);

            const progressText = document.createElement("p");
            progressText.className = "goal-percent";
            progressText.textContent = progress + "% saved";

            const targetDate = document.createElement("p");
            targetDate.className = "goal-meta";
            targetDate.textContent = "Target date: " + goal.date;

            const monthlySaving = document.createElement("p");
            monthlySaving.className = "goal-meta";
            monthlySaving.textContent = "Save about Rs. " + goal.monthly + " / month";

            card.appendChild(heading);
            card.appendChild(amount);
            card.appendChild(progressBar);
            card.appendChild(progressText);
            card.appendChild(targetDate);
            card.appendChild(monthlySaving);
            return card;
        });

        goalCards.forEach(function (card) {
            goalList.appendChild(card);
        });
    }

    // Create the investment table rows from the investments array.
    function renderInvestments() {
        investmentList.textContent = "";
        let totalInvested = 0;

        investments.forEach(function (investment) {
            const row = document.createElement("tr");
            const typeCell = document.createElement("td");
            const riskCell = document.createElement("td");
            const amountCell = document.createElement("td");

            typeCell.textContent = investment.type;
            riskCell.textContent = investment.risk;
            amountCell.textContent = "Rs. " + investment.amount;
            amountCell.className = "amount";
            totalInvested = totalInvested + investment.amount;

            row.appendChild(typeCell);
            row.appendChild(riskCell);
            row.appendChild(amountCell);
            investmentList.appendChild(row);
        });

        document.querySelector("#invested-total").textContent = "Rs. " + totalInvested;
    }

    // Add a new goal to the array when the goal form is submitted.
    addGoalForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const name = document.querySelector("#goal-name").value.trim();
        const targetValue = document.querySelector("#goal-amount").value;
        const date = document.querySelector("#goal-date").value;
        const target = parseFloat(targetValue);

        if (name === "" || targetValue === "" || isNaN(target) || target <= 0 || date === "") {
            alert("Please enter a goal name, a valid target amount and a date.");
            return;
        }

        goals.push({
            name: name,
            saved: 0,
            target: target,
            date: date,
            monthly: Math.ceil(target / 6)
        });

        goalMessage.textContent = "Your goal has been added to this page. It will remain until the page is reloaded.";
        addGoalForm.reset();
        renderGoals();
    });

    renderGoals();
    renderInvestments();
});
