(() => {
    const accountDialog = document.querySelector("#account-dialog");
    const accountForm = document.querySelector("#account-login-form");
    const accountProfile = document.querySelector("#account-profile");
    const accountStatus = document.querySelector("#account-status");
    const accountLabel = document.querySelector("[data-account-label]");
    const toast = document.querySelector("#toast");
    const i18n = window.cafeI18n;
    const accountKey = "studentencafe-account";
    const settingsKey = "studentencafe-settings";
    let toastTimer;

    const defaultSettings = {
        contrast: "standard",
        largeText: false,
        reduceMotion: false
    };

    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3000);
    }

    function readAccount() {
        try {
            const value = window.localStorage.getItem(accountKey);
            if (!value) return null;
            const account = JSON.parse(value);
            if (typeof account.email !== "string" || !account.email.includes("@")) {
                throw new Error("Het opgeslagen account heeft een ongeldig formaat.");
            }
            return account;
        } catch (error) {
            console.error("Het account kon niet worden gelezen.", error);
            return null;
        }
    }

    function readSettings() {
        try {
            const value = window.localStorage.getItem(settingsKey);
            if (!value) return { ...defaultSettings };
            const saved = JSON.parse(value);
            if (
                !saved
                || !["standard", "high"].includes(saved.contrast)
                || typeof saved.largeText !== "boolean"
                || typeof saved.reduceMotion !== "boolean"
            ) {
                throw new Error("De opgeslagen instellingen hebben een ongeldig formaat.");
            }
            return saved;
        } catch (error) {
            console.error("De instellingen konden niet worden gelezen.", error);
            showToast(i18n.t("account.storageError"));
            return { ...defaultSettings };
        }
    }

    function applySettings(settings) {
        document.documentElement.dataset.contrast = settings.contrast;
        document.documentElement.dataset.textSize = settings.largeText ? "large" : "normal";
        document.documentElement.dataset.motion = settings.reduceMotion ? "reduced" : "full";
        document.querySelector("#setting-contrast").value = settings.contrast;
        document.querySelector('[data-setting="largeText"]').checked = settings.largeText;
        document.querySelector('[data-setting="reduceMotion"]').checked = settings.reduceMotion;
    }

    function saveSettings(settings) {
        applySettings(settings);
        try {
            window.localStorage.setItem(settingsKey, JSON.stringify(settings));
        } catch (error) {
            console.error("De instellingen konden niet worden bewaard.", error);
            showToast(i18n.t("account.storageError"));
        }
    }

    function updateAccount(account) {
        const signedIn = Boolean(account);
        accountForm.hidden = signedIn;
        accountProfile.hidden = !signedIn;
        accountLabel.textContent = i18n.t(signedIn ? "account.account" : "account.login");
        if (signedIn) {
            accountStatus.textContent = i18n.t("account.signedIn", { email: account.email });
        }
    }

    function openTab(tabName) {
        document.querySelectorAll("[data-account-tab]").forEach((tab) => {
            const active = tab.dataset.accountTab === tabName;
            tab.classList.toggle("active", active);
            tab.setAttribute("aria-selected", String(active));
            document.querySelector(`#account-panel-${tab.dataset.accountTab}`).hidden = !active;
        });
    }

    let settings = readSettings();
    let account = readAccount();
    applySettings(settings);
    updateAccount(account);

    document.querySelector("#open-account").addEventListener("click", () => {
        openTab(account ? "settings" : "login");
        accountDialog.showModal();
    });

    document.querySelectorAll("[data-account-tab]").forEach((tab) => {
        tab.addEventListener("click", () => openTab(tab.dataset.accountTab));
    });

    accountForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const formData = new FormData(accountForm);
        const email = String(formData.get("email")).trim().toLocaleLowerCase();
        const password = String(formData.get("password"));
        if (!email || !password) return;

        account = { email };
        try {
            window.localStorage.setItem(accountKey, JSON.stringify(account));
        } catch (error) {
            console.error("De accountsessie kon niet worden bewaard.", error);
            showToast(i18n.t("account.storageError"));
            return;
        }
        accountForm.reset();
        updateAccount(account);
        openTab("login");
        showToast(i18n.t("account.loginSuccess"));
    });

    document.querySelector("#account-logout").addEventListener("click", () => {
        account = null;
        try {
            window.localStorage.removeItem(accountKey);
        } catch (error) {
            console.error("De accountsessie kon niet worden verwijderd.", error);
            showToast(i18n.t("account.storageError"));
            return;
        }
        updateAccount(account);
        openTab("login");
        showToast(i18n.t("account.logoutSuccess"));
    });

    document.querySelectorAll("[data-setting]").forEach((control) => {
        control.addEventListener("change", () => {
            settings = {
                ...settings,
                [control.dataset.setting]: control.type === "checkbox" ? control.checked : control.value
            };
            saveSettings(settings);
        });
    });

    window.addEventListener("languagechange", () => updateAccount(account));
    accountDialog.addEventListener("click", (event) => {
        if (event.target === accountDialog) accountDialog.close();
    });
})();
