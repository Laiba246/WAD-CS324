// Shared JavaScript for all FinSlayy website pages.
// It creates the sidebar, topbar and footer, and loads images when needed.

document.addEventListener("DOMContentLoaded", function () {
    const currentPage = document.body.dataset.page;
    const pathPrefix = document.body.dataset.pathPrefix || "";

    const homeLink = pathPrefix + "index.html";
    const expensesLink = pathPrefix + "pages/html/expenses.html";
    const goalsLink = pathPrefix + "pages/html/goals.html";
    const chatLink = pathPrefix + "pages/html/chat.html";

    // Create the sidebar and its navigation links.
    function buildSidebar() {
        const sidebar = document.querySelector("#shared-sidebar");
        if (!sidebar) {
            return;
        }

        const brand = document.createElement("div");
        brand.className = "sidebar-brand";

        const logo = document.createElement("img");
        logo.className = "logo lazy";
        logo.dataset.src = pathPrefix + "assets/images/logo.png";
        logo.dataset.alt = "FinSlayy logo";
        logo.alt = "FinSlayy logo";
        logo.width = 190;
        logo.height = 60;

        const tagline = document.createElement("p");
        tagline.className = "tagline";
        tagline.textContent = "Make your money slay!";

        const menuButton = document.createElement("button");
        menuButton.type = "button";
        menuButton.className = "menu-toggle";
        menuButton.textContent = "☰";
        menuButton.setAttribute("aria-label", "Toggle navigation menu");
        menuButton.setAttribute("aria-expanded", "false");

        brand.appendChild(logo);
        brand.appendChild(tagline);
        brand.appendChild(menuButton);
        sidebar.appendChild(brand);

        const nav = document.createElement("nav");
        nav.setAttribute("aria-label", "Main navigation");
        const navList = document.createElement("ul");

        const pages = [
            { key: "home", label: "Home", url: homeLink },
            { key: "expenses", label: "Expenses", url: expensesLink },
            { key: "goals", label: "Goals & Investment", url: goalsLink },
            { key: "chat", label: "AI Chat", url: chatLink }
        ];

        pages.forEach(function (page) {
            const listItem = document.createElement("li");
            const link = document.createElement("a");
            link.href = page.url;
            link.textContent = page.label;

            if (page.key === currentPage) {
                link.classList.add("active");
                link.setAttribute("aria-current", "page");
            }

            listItem.appendChild(link);
            navList.appendChild(listItem);
        });

        nav.appendChild(navList);
        sidebar.appendChild(nav);

        // Bonus 2: restore the saved mobile navigation state.
        const savedMenuState = localStorage.getItem("finSlayyMenuState");
        if (savedMenuState === "open") {
            sidebar.classList.add("nav-open");
            menuButton.setAttribute("aria-expanded", "true");
        }

        // One click listener opens or closes the mobile navigation.
        menuButton.addEventListener("click", function () {
            sidebar.classList.toggle("nav-open");
            const menuIsOpen = sidebar.classList.contains("nav-open");
            menuButton.setAttribute("aria-expanded", menuIsOpen);

            if (menuIsOpen) {
                localStorage.setItem("finSlayyMenuState", "open");
            } else {
                localStorage.setItem("finSlayyMenuState", "closed");
            }
        });
    }

    // Create the shared search bar, notification link and profile image.
    function buildTopbar() {
        const topbarContainer = document.querySelector("#shared-topbar");
        if (!topbarContainer) {
            return;
        }

        const topbar = document.createElement("div");
        topbar.className = "topbar";

        const searchForm = document.createElement("form");
        searchForm.className = "top-input";
        searchForm.action = chatLink;
        searchForm.method = "get";

        const searchLabel = document.createElement("label");
        searchLabel.className = "visually-hidden";
        searchLabel.htmlFor = "site-search";
        searchLabel.textContent = "Search or ask FinSlayy";

        const searchInput = document.createElement("input");
        searchInput.type = "search";
        searchInput.id = "site-search";
        searchInput.name = "q";
        searchInput.placeholder = "Search or ask FinSlayy...";

        searchForm.appendChild(searchLabel);
        searchForm.appendChild(searchInput);

        const rightSide = document.createElement("div");
        rightSide.className = "topbar-right";

        const notificationLink = document.createElement("a");
        notificationLink.className = "bell";
        notificationLink.href = expensesLink + "#transactions";
        notificationLink.title = "View transactions";
        notificationLink.textContent = "🔔";
        notificationLink.setAttribute("aria-label", "View transactions");

        const avatar = document.createElement("img");
        avatar.className = "avatar lazy";
        avatar.dataset.src = pathPrefix + "assets/images/avatar.png";
        avatar.dataset.alt = "Your profile picture";
        avatar.alt = "Your profile picture";
        avatar.width = 40;
        avatar.height = 40;

        rightSide.appendChild(notificationLink);
        rightSide.appendChild(avatar);
        topbar.appendChild(searchForm);
        topbar.appendChild(rightSide);
        topbarContainer.appendChild(topbar);
    }

    // Create the shared footer.
    function buildFooter() {
        const footerContainer = document.querySelector("#shared-footer");
        if (!footerContainer) {
            return;
        }

        const footer = document.createElement("footer");
        footer.className = "site-footer";

        const footerText = document.createElement("p");
        footerText.textContent = "© 2026 FinSlayy. Manage your money with confidence.";

        footer.appendChild(footerText);
        footerContainer.appendChild(footer);
    }

    // Dashboard overview cards are stored as objects in an array.
    const overviewStats = [
        { label: "Total Income", amount: "Rs. 150,000" },
        { label: "Total Expenses", amount: "Rs. 91,500" },
        { label: "Savings", amount: "Rs. 28,000" },
        { label: "Invested", amount: "Rs. 30,000" }
    ];

    function renderOverviewStats() {
        const statList = document.querySelector("#stat-list");
        if (!statList) {
            return;
        }

        overviewStats.forEach(function (stat) {
            const card = document.createElement("article");
            const heading = document.createElement("h2");
            const amount = document.createElement("p");

            card.className = "card stat";
            heading.className = "stat-label";
            heading.textContent = stat.label;
            amount.className = "stat-value";
            amount.textContent = stat.amount;

            card.appendChild(heading);
            card.appendChild(amount);
            statList.appendChild(card);
        });
    }

    // Dashboard bills are stored as objects in an array.
    const upcomingBills = [
        { name: "Electricity", due: "5 Nov", amount: "Rs. 5,000" },
        { name: "Internet", due: "10 Nov", amount: "Rs. 3,000" },
        { name: "Loan Payment", due: "15 Nov", amount: "Rs. 15,000" }
    ];

    function renderUpcomingBills() {
        const billList = document.querySelector("#bill-list");
        if (!billList) {
            return;
        }

        upcomingBills.forEach(function (bill) {
            const item = document.createElement("li");
            const billInfo = document.createElement("span");
            const billName = document.createElement("span");
            const dueDate = document.createElement("span");
            const billAmount = document.createElement("span");

            billName.textContent = bill.name;
            dueDate.className = "due";
            dueDate.textContent = "Due: " + bill.due;
            billAmount.textContent = bill.amount;

            billInfo.appendChild(billName);
            billInfo.appendChild(dueDate);
            item.appendChild(billInfo);
            item.appendChild(billAmount);
            billList.appendChild(item);
        });
    }

    // Load images when they are close to the visible browser window.
    function lazyLoadImages() {
        const images = document.querySelectorAll("img.lazy");

        images.forEach(function (img) {
            if (img.offsetTop < (window.innerHeight + window.pageYOffset)) {
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.alt = img.dataset.alt;
                    img.classList.remove("lazy");
                }
            }
        });
    }

    buildSidebar();
    buildTopbar();
    buildFooter();
    renderOverviewStats();
    renderUpcomingBills();

    // Listen for frame events so images can load while the user scrolls or resizes.
    lazyLoadImages();
    document.addEventListener("scroll", lazyLoadImages);
    window.addEventListener("resize", lazyLoadImages);
    window.addEventListener("orientationchange", lazyLoadImages);
});
