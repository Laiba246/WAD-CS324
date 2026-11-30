// JavaScript for expense filtering, sorting, adding and selecting transactions.

document.addEventListener("DOMContentLoaded", function () {
    // Each transaction is stored as an object inside this array.
    const transactions = [
        { id: 1, date: "17 Oct", description: "Amazon", category: "wants", amount: 7500, selected: false },
        { id: 2, date: "15 Oct", description: "Utility Bill", category: "needs", amount: 4200, selected: false },
        { id: 3, date: "13 Oct", description: "Grocery Store", category: "needs", amount: 6800, selected: false },
        { id: 4, date: "11 Oct", description: "Restaurant", category: "wants", amount: 3500, selected: false },
        { id: 5, date: "8 Oct", description: "Laptop fund transfer", category: "future", amount: 10000, selected: false }
    ];

    // This array stores the totals used by the category cards.
    const categories = [
        { key: "needs", name: "Needs", spent: 50000, budget: 75000 },
        { key: "wants", name: "Wants", spent: 30500, budget: 45000 },
        { key: "future", name: "Future Self", spent: 11000, budget: 30000 }
    ];

    const transactionList = document.querySelector("#transaction-list");
    const searchInput = document.querySelector("#transaction-search");
    const categoryFilter = document.querySelector("#category-filter");
    const sortSelect = document.querySelector("#sort-transactions");
    const selectedCount = document.querySelector("#selected-count");
    const selectedTotal = document.querySelector("#selected-total");
    const categoryList = document.querySelector("#category-list");
    const addExpenseForm = document.querySelector("#add-expense-form");
    const expenseMessage = document.querySelector("#expense-message");

    // Create a table row for each transaction object.
    function renderTransactions(items) {
        transactionList.textContent = "";

        if (items.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 5;
            cell.textContent = "No transactions match your search or category.";
            row.appendChild(cell);
            transactionList.appendChild(row);
        } else {
            items.forEach(function (transaction) {
                const row = document.createElement("tr");
                const dateCell = document.createElement("td");
                const descriptionCell = document.createElement("td");
                const categoryCell = document.createElement("td");
                const amountCell = document.createElement("td");
                const actionCell = document.createElement("td");
                const selectButton = document.createElement("button");

                dateCell.textContent = transaction.date;
                descriptionCell.textContent = transaction.description;
                categoryCell.textContent = transaction.category;
                amountCell.textContent = "Rs. " + transaction.amount;
                amountCell.className = "amount";

                selectButton.type = "button";
                selectButton.className = "btn btn-outline select-transaction";
                selectButton.dataset.id = transaction.id;
                selectButton.dataset.action = "select";
                selectButton.textContent = transaction.selected ? "Selected" : "Select";

                if (transaction.selected) {
                    row.classList.add("selected-row");
                }

                actionCell.appendChild(selectButton);
                row.appendChild(dateCell);
                row.appendChild(descriptionCell);
                row.appendChild(categoryCell);
                row.appendChild(amountCell);
                row.appendChild(actionCell);
                transactionList.appendChild(row);
            });
        }
    }

    // Display the category cards from the categories array.
    function renderCategories() {
        categoryList.textContent = "";

        categories.forEach(function (category) {
            const card = document.createElement("article");
            const heading = document.createElement("h3");
            const spent = document.createElement("p");
            const budget = document.createElement("p");
            const bar = document.createElement("div");
            const fill = document.createElement("div");
            const percentText = document.createElement("p");
            const percent = Math.round((category.spent / category.budget) * 100);

            card.className = "card category-card category-" + category.key;
            heading.textContent = category.name;
            spent.className = "big-number";
            spent.textContent = "Rs. " + category.spent;
            budget.className = "muted";
            budget.textContent = "of Rs. " + category.budget + " budget";
            bar.className = "bar";
            fill.className = "bar-fill";
            fill.style.width = percent + "%";
            percentText.className = "muted";
            percentText.textContent = percent + "% used";

            bar.appendChild(fill);
            card.appendChild(heading);
            card.appendChild(spent);
            card.appendChild(budget);
            card.appendChild(bar);
            card.appendChild(percentText);
            categoryList.appendChild(card);
        });
    }

    // Filter the original transactions array using the search text and category.
    function filterAndSortTransactions() {
        const selectedCategory = categoryFilter.value;
        const searchText = searchInput.value.toLowerCase();

        let displayedTransactions = transactions.filter((transaction) => {
            const categoryMatches = selectedCategory === "all" || transaction.category === selectedCategory;
            const textMatches = transaction.description.toLowerCase().indexOf(searchText) !== -1;
            return categoryMatches && textMatches;
        });

        // sort() uses a comparison function to compare two transaction objects.
        if (sortSelect.value === "amount-low") {
            displayedTransactions.sort((a, b) => {
                if (a.amount < b.amount) return -1;
                if (a.amount > b.amount) return 1;
                return 0;
            });
        } else if (sortSelect.value === "amount-high") {
            displayedTransactions.sort((a, b) => {
                if (a.amount > b.amount) return -1;
                if (a.amount < b.amount) return 1;
                return 0;
            });
        } else if (sortSelect.value === "name-az") {
            displayedTransactions.sort((a, b) => {
                if (a.description.toLowerCase() < b.description.toLowerCase()) return -1;
                if (a.description.toLowerCase() > b.description.toLowerCase()) return 1;
                return 0;
            });
        }

        renderTransactions(displayedTransactions);
    }

    // reduce() calculates the number and total amount of selected transactions.
    function updateSummary() {
        const summary = transactions.reduce((result, transaction) => {
            if (transaction.selected) {
                result.count = result.count + 1;
                result.amount = result.amount + transaction.amount;
            }
            return result;
        }, { count: 0, amount: 0 });

        selectedTotal.textContent = "Rs. " + summary.amount;
        selectedCount.textContent = summary.count;
    }

    // Event delegation: one click listener handles all buttons inside the table body.
    transactionList.addEventListener("click", function (e) {
        if (e.target && e.target.nodeName === "BUTTON" && e.target.dataset.action === "select") {
            const transactionId = parseInt(e.target.dataset.id);

            // find() returns the transaction object that matches the clicked button.
            const clickedTransaction = transactions.find((transaction) => transaction.id === transactionId);

            if (clickedTransaction) {
                clickedTransaction.selected = !clickedTransaction.selected;
                filterAndSortTransactions();
                updateSummary();
            }
        }
    });

    searchInput.addEventListener("input", filterAndSortTransactions);
    categoryFilter.addEventListener("change", filterAndSortTransactions);
    sortSelect.addEventListener("change", filterAndSortTransactions);

    // Add a new expense to the current page's array when the form is submitted.
    addExpenseForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const description = document.querySelector("#expense-desc").value.trim();
        const amountValue = document.querySelector("#expense-amount").value;
        const category = document.querySelector("#expense-category").value;
        const date = document.querySelector("#expense-date").value;
        const amount = parseFloat(amountValue);

        if (description === "" || amountValue === "" || isNaN(amount) || amount <= 0 || date === "") {
            alert("Please enter a description, a valid amount and a date.");
            return;
        }

        const newTransaction = {
            id: transactions.length + 1,
            date: date,
            description: description,
            category: category,
            amount: amount,
            selected: false
        };
        transactions.push(newTransaction);

        const matchingCategory = categories.find((item) => item.key === category);
        if (matchingCategory) {
            matchingCategory.spent = matchingCategory.spent + amount;
        }

        expenseMessage.textContent = "The expense was added to this page. It will remain until the page is reloaded.";
        addExpenseForm.reset();
        renderCategories();
        filterAndSortTransactions();
        updateSummary();
        updateMonthlySpending();
    });

    // Update the spending overview after a new expense is added.
    function updateMonthlySpending() {
        const totalSpent = categories.reduce((total, category) => total + category.spent, 0);
        const percentage = Math.round((totalSpent / 150000) * 100);

        document.querySelector("#monthly-spending-amount").textContent = "Rs. " + totalSpent;
        document.querySelector("#monthly-spending-fill").style.width = percentage + "%";
        document.querySelector("#monthly-spending-percent").textContent = percentage + "% of your income spent";

        if (totalSpent <= 150000) {
            document.querySelector("#monthly-spending-note").textContent = "You're within your budget!";
        } else {
            document.querySelector("#monthly-spending-note").textContent = "You have passed your monthly budget.";
        }
    }

    // Show the initial transaction list, categories and selected-item summary.
    updateMonthlySpending();
    renderCategories();
    filterAndSortTransactions();
    updateSummary();
});
