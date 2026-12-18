(() => {
    const dialog = document.querySelector("#admin-dialog");
    const setupPanel = document.querySelector("#admin-setup-panel");
    const loginPanel = document.querySelector("#admin-login-panel");
    const managementPanel = document.querySelector("#admin-management-panel");
    const setupForm = document.querySelector("#admin-setup-form");
    const loginForm = document.querySelector("#admin-login-form");
    const eventList = document.querySelector("#admin-event-list");
    const productList = document.querySelector("#admin-product-list");
    const rejectReasonDialog = document.querySelector("#reject-reason-dialog");
    const rejectReasonForm = document.querySelector("#reject-reason-form");
    const toast = document.querySelector("#toast");
    const i18n = window.cafeI18n;
    const passwordKey = "studentencafe-admin-password";
    const sessionKey = "studentencafe-admin-session";
    const productAvailabilityKey = "studentencafe-product-availability";
    const adminEmail = "bailey.stroeken@gmail.com";
    const inventory = [
        ["koffie", "Drank", true], ["cappuccino", "Drank", true], ["thee", "Drank", true],
        ["warme-chocolademelk", "Drank", true], ["espresso", "Drank", true], ["latte-macchiato", "Drank", true],
        ["cola", "Drank", true], ["fanta", "Drank", true], ["ice-tea", "Drank", true],
        ["plat-water", "Drank", true], ["fruitsap-sinaas", "Drank", false], ["bruiswater", "Drank", true],
        ["citroenlimonade", "Drank", true], ["pils", "Drank", true], ["blond-bier", "Drank", true],
        ["fruitbier", "Drank", true], ["radler", "Drank", true], ["duvel", "Drank", true],
        ["energiedrank", "Drank", true], ["rode-wijn", "Drank", true], ["rose", "Drank", true],
        ["chips-naturel", "Snack", true], ["chips-paprika", "Snack", true], ["doritos-nacho", "Snack", true],
        ["pringles-original", "Snack", true], ["mms-peanut", "Snack", true], ["mms-choco", "Snack", true],
        ["snickers", "Snack", true], ["twix", "Snack", true], ["kitkat", "Snack", true], ["oreo", "Snack", true]
    ];
    const productNames = {
        koffie: "Koffie", cappuccino: "Cappuccino", thee: "Thee", "warme-chocolademelk": "Warme chocolademelk",
        espresso: "Espresso", "latte-macchiato": "Latte macchiato", cola: "Cola", fanta: "Fanta", "ice-tea": "Ice tea",
        "plat-water": "Plat water", "fruitsap-sinaas": "Fruitsap sinaas", bruiswater: "Bruiswater",
        citroenlimonade: "Citroenlimonade", pils: "Pils", "blond-bier": "Blond bier", fruitbier: "Fruitbier",
        radler: "Radler", duvel: "Duvel", energiedrank: "Monster Energy", "rode-wijn": "Rode wijn", rose: "Rosé",
        "chips-naturel": "Chips naturel", "chips-paprika": "Chips paprika", "doritos-nacho": "Nachochips",
        "pringles-original": "Chips original", "mms-peanut": "M&M's Peanut", "mms-choco": "M&M's Choco",
        snickers: "Snickers", twix: "Twix", kitkat: "KitKat", oreo: "Oreo"
    };
    let toastTimer;
    let pendingRejectId = null;

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3000);
    }

    function readConfig() {
        try {
            const value = window.localStorage.getItem(passwordKey);
            if (!value) return null;
            const config = JSON.parse(value);
            if (
                typeof config.salt !== "string"
                || !/^(?:[0-9a-f]{2})+$/i.test(config.salt)
                || typeof config.passwordHash !== "string"
                || !/^[0-9a-f]{64}$/i.test(config.passwordHash)
            ) {
                throw new Error("De adminconfiguratie heeft een ongeldig formaat.");
            }
            return config;
        } catch (error) {
            console.error("De adminconfiguratie kon niet worden gelezen.", error);
            showToast(i18n.t("account.storageError"));
            return false;
        }
    }

    async function hashPassword(password, salt) {
        if (!window.crypto || !window.crypto.subtle) {
            throw new Error("Web Crypto is unavailable in this browser context.");
        }
        const keyMaterial = await window.crypto.subtle.importKey(
            "raw",
            new TextEncoder().encode(password),
            "PBKDF2",
            false,
            ["deriveBits"]
        );
        const result = await window.crypto.subtle.deriveBits({
            name: "PBKDF2",
            salt,
            iterations: 180000,
            hash: "SHA-256"
        }, keyMaterial, 256);
        return Array.from(new Uint8Array(result), (byte) => byte.toString(16).padStart(2, "0")).join("");
    }

    function hexToBytes(value) {
        return new Uint8Array(value.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)));
    }

    function isAuthenticated() {
        try {
            return window.sessionStorage.getItem(sessionKey) === "true";
        } catch (error) {
            console.error("De adminstatus kon niet worden gelezen.", error);
            return false;
        }
    }

    function isAdminAccountSignedIn() {
        try {
            const value = window.localStorage.getItem("studentencafe-account");
            if (!value) return false;
            const account = JSON.parse(value);
            return typeof account.email === "string" && account.email.toLocaleLowerCase() === adminEmail;
        } catch (error) {
            console.error("Het account voor adminbeheer kon niet worden gecontroleerd.", error);
            return false;
        }
    }

    function saveSession() {
        try {
            window.sessionStorage.setItem(sessionKey, "true");
            return true;
        } catch (error) {
            console.error("De adminstatus kon niet worden bewaard.", error);
            showToast(i18n.t("account.storageError"));
            return false;
        }
    }

    function renderRequests() {
        eventList.replaceChildren();
        const requests = window.cafeEvents.getRequests();
        if (!requests) return;
        const empty = document.createElement("p");
        empty.className = "account-note";
        empty.textContent = i18n.t("admin.noRequests");
        empty.hidden = requests.length > 0;
        eventList.append(empty);

        requests.slice().reverse().forEach((request) => {
            const article = document.createElement("article");
            article.className = "admin-event-item";
            const heading = document.createElement("div");
            heading.className = "admin-event-heading";
            const title = document.createElement("h3");
            title.textContent = request.title;
            const status = document.createElement("span");
            status.className = `admin-status is-${request.status}`;
            status.textContent = i18n.t(`admin.${request.status}`);
            heading.append(title, status);

            const meta = document.createElement("p");
            meta.textContent = `${request.date} · ${request.startTime}–${request.endTime} · ${request.name} (${request.email})`;
            const description = document.createElement("p");
            description.textContent = request.description;
            const actions = document.createElement("div");
            actions.className = "admin-event-actions";
            if (request.status === "rejected" && request.rejectionReason) {
                const reason = document.createElement("p");
                reason.className = "admin-rejection-reason";
                reason.textContent = `${i18n.t("admin.rejectReasonLabel")}: ${request.rejectionReason}`;
                article.append(heading, meta, description, reason);
            } else {
                article.append(heading, meta, description);
            }
            if (request.status !== "approved") {
                actions.append(makeAction("approve", request.id, i18n.t("admin.approve")));
            }
            if (request.status !== "rejected") {
                actions.append(makeAction("reject", request.id, i18n.t("admin.reject")));
            }
            actions.append(makeAction("delete", request.id, i18n.t("admin.delete")));
            article.append(actions);
            eventList.append(article);
        });
    }

    function readAvailability() {
        try {
            const value = window.localStorage.getItem(productAvailabilityKey);
            if (!value) return {};
            const availability = JSON.parse(value);
            if (
                !availability
                || Array.isArray(availability)
                || typeof availability !== "object"
                || Object.values(availability).some((available) => typeof available !== "boolean")
            ) {
                throw new Error("De productbeschikbaarheid heeft een ongeldig formaat.");
            }
            return availability;
        } catch (error) {
            console.error("De productbeschikbaarheid kon niet worden gelezen.", error);
            showToast(i18n.t("admin.productsStorageError"));
            return null;
        }
    }

    function renderAvailability() {
        const availability = readAvailability();
        productList.replaceChildren();
        if (!availability) return;
        inventory.forEach(([id, kind, defaultAvailable]) => {
            const label = document.createElement("label");
            label.className = "setting-toggle admin-product-toggle";
            const title = document.createElement("span");
            const productName = i18n.productText({ id, name: productNames[id] }, "name");
            title.textContent = `${i18n.t(kind === "Drank" ? "menu.drink" : "menu.snack")}: ${productName}`;
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = Object.hasOwn(availability, id) ? availability[id] : defaultAvailable;
            checkbox.dataset.availabilityId = id;
            checkbox.setAttribute("aria-label", i18n.t("admin.productAvailable", { name: productName }));
            label.append(title, checkbox);
            productList.append(label);
        });
    }

    function makeAction(action, id, label) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `admin-action admin-action-${action}`;
        button.dataset.adminAction = action;
        button.dataset.requestId = id;
        button.textContent = label;
        return button;
    }

    function renderAccess() {
        const isAdminAccount = isAdminAccountSignedIn();
        const config = readConfig();
        const isAuthenticatedNow = isAdminAccount && isAuthenticated();
        setupPanel.hidden = !isAdminAccount || config !== null;
        loginPanel.hidden = !isAdminAccount || !config || config === false || isAuthenticatedNow;
        managementPanel.hidden = !isAuthenticatedNow || !config;
        document.querySelector("#admin-error").hidden = !isAdminAccount || config !== false;
        if (isAuthenticatedNow && config) {
            renderRequests();
            renderAvailability();
        }
    }

    document.querySelectorAll("[data-admin-open]").forEach((button) => {
        button.addEventListener("click", () => {
            if (!isAdminAccountSignedIn()) return;
            dialog.showModal();
            renderAccess();
        });
    });

    setupForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const formData = new FormData(setupForm);
        if (String(formData.get("email")).trim().toLocaleLowerCase() !== adminEmail || !isAdminAccountSignedIn()) {
            showToast(i18n.t("admin.loginFailed"));
            return;
        }
        const password = String(formData.get("password"));
        if (password !== String(formData.get("confirmPassword"))) {
            showToast(i18n.t("admin.passwordMismatch"));
            return;
        }
        let salt;
        let passwordHash;
        try {
            salt = window.crypto.getRandomValues(new Uint8Array(16));
            passwordHash = await hashPassword(password, salt);
        } catch (error) {
            console.error("Het adminwachtwoord kon niet worden verwerkt.", error);
            showToast(i18n.t("account.cryptoError"));
            return;
        }
        try {
            const saltHex = Array.from(salt, (byte) => byte.toString(16).padStart(2, "0")).join("");
            window.localStorage.setItem(passwordKey, JSON.stringify({ salt: saltHex, passwordHash }));
            if (!saveSession()) return;
            setupForm.reset();
            renderAccess();
            showToast(i18n.t("admin.passwordSaved"));
        } catch (error) {
            console.error("Het adminwachtwoord kon niet worden ingesteld.", error);
            showToast(i18n.t("account.storageError"));
        }
    });

    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const config = readConfig();
        if (!config || config === false || !isAdminAccountSignedIn()) return;
        try {
            const formData = new FormData(loginForm);
            const email = String(formData.get("email")).trim().toLocaleLowerCase();
            const password = String(formData.get("password"));
            if (email !== adminEmail) {
                showToast(i18n.t("admin.loginFailed"));
                return;
            }
            if (await hashPassword(password, hexToBytes(config.salt)) !== config.passwordHash) {
                showToast(i18n.t("admin.loginFailed"));
                return;
            }
            if (!saveSession()) return;
            loginForm.reset();
            renderAccess();
        } catch (error) {
            console.error("De adminlogin kon niet worden gecontroleerd.", error);
            showToast(i18n.t("account.cryptoError"));
        }
    });

    eventList.addEventListener("click", (event) => {
        const button = event.target.closest("[data-admin-action]");
        if (!button || !isAuthenticated()) return;
        const { adminAction, requestId } = button.dataset;
        if (adminAction === "delete" && !window.confirm(i18n.t("admin.confirmDelete"))) return;
        if (adminAction === "reject") {
            pendingRejectId = requestId;
            rejectReasonForm.reset();
            rejectReasonDialog.showModal();
            return;
        }
        const changed = adminAction === "approve"
            ? window.cafeEvents.approve(requestId)
            : window.cafeEvents.remove(requestId);
        if (!changed) return;
        renderRequests();
        showToast(i18n.t(adminAction === "delete" ? "admin.deleted" : "admin.updated"));
    });

    rejectReasonForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!pendingRejectId || !isAuthenticated()) return;
        const reason = String(new FormData(rejectReasonForm).get("reason")).trim();
        if (!reason) {
            showToast(i18n.t("admin.rejectReasonRequired"));
            return;
        }
        if (!window.cafeEvents.reject(pendingRejectId, reason)) return;
        pendingRejectId = null;
        rejectReasonDialog.close();
        renderRequests();
        showToast(i18n.t("admin.updated"));
    });

    productList.addEventListener("change", (event) => {
        const checkbox = event.target.closest("[data-availability-id]");
        if (!checkbox || !isAuthenticated()) return;
        const availability = readAvailability();
        if (!availability) {
            renderAvailability();
            return;
        }
        const product = inventory.find(([id]) => id === checkbox.dataset.availabilityId);
        if (!product) return;
        availability[product[0]] = checkbox.checked;
        try {
            window.localStorage.setItem(productAvailabilityKey, JSON.stringify(availability));
        } catch (error) {
            console.error("De productbeschikbaarheid kon niet worden bewaard.", error);
            showToast(i18n.t("account.storageError"));
            renderAvailability();
            return;
        }
        window.dispatchEvent(new CustomEvent("menuavailabilitychange", {
            detail: { id: product[0], available: checkbox.checked }
        }));
    });

    document.querySelector("#admin-logout").addEventListener("click", () => {
        try {
            window.sessionStorage.removeItem(sessionKey);
        } catch (error) {
            console.error("De adminstatus kon niet worden verwijderd.", error);
            showToast(i18n.t("account.storageError"));
            return;
        }
        renderAccess();
    });

    window.addEventListener("eventrequestschange", renderRequests);
    window.addEventListener("languagechange", () => {
        renderAccess();
        if (isAuthenticated()) renderAvailability();
    });
    rejectReasonDialog.addEventListener("close", () => { pendingRejectId = null; });
    rejectReasonDialog.addEventListener("click", (event) => {
        if (event.target === rejectReasonDialog) rejectReasonDialog.close();
    });
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });
})();
