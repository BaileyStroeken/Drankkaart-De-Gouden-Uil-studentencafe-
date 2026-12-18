(() => {
    const accountDialog = document.querySelector("#account-dialog");
    const accountDialogs = {};
    const accountMenuButton = document.querySelector("#open-account");
    const accountDropdown = document.querySelector("#account-dropdown");
    const accountForm = document.querySelector("#account-login-form");
    const signupForm = document.querySelector("#account-signup-form");
    const wifiQrForm = document.querySelector("#wifi-qr-form");
    const profileForm = document.querySelector("#profile-form");
    const passwordForm = document.querySelector("#password-change-form");
    const accountProfile = document.querySelector("#account-profile");
    const accountStatus = document.querySelector("#account-status");
    const accountLabel = document.querySelector("[data-account-label]");
    const toast = document.querySelector("#toast");
    const i18n = window.cafeI18n;
    const accountKey = "studentencafe-account";
    const registeredAccountsKey = "studentencafe-registered-accounts";
    const settingsKey = "studentencafe-settings";
    let toastTimer;
    let profile = { name: "", firstName: "", lastName: "", username: "", phone: "", bio: "", photo: "" };

    const defaultSettings = {
        contrast: "standard",
        textSize: "normal",
        animations: true,
        timezone: "Europe/Brussels",
        notifications: false,
        profileVisibility: "private",
        theme: "dark",
        density: "comfortable",
        startPage: "index.html"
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
            const savedAccount = JSON.parse(value);
            if (typeof savedAccount.email !== "string" || !savedAccount.email.includes("@")) {
                throw new Error("Het opgeslagen account heeft een ongeldig formaat.");
            }
            return savedAccount;
        } catch (error) {
            console.error("Het account kon niet worden gelezen.", error);
            return null;
        }
    }

    function readAccounts() {
        try {
            const value = window.localStorage.getItem(registeredAccountsKey);
            if (!value) return [];
            const accounts = JSON.parse(value);
            if (!Array.isArray(accounts) || accounts.some((savedAccount) => (
                typeof savedAccount.email !== "string"
                || typeof savedAccount.salt !== "string"
                || typeof savedAccount.passwordHash !== "string"
            ))) {
                throw new Error("De opgeslagen accounts hebben een ongeldig formaat.");
            }
            return accounts;
        } catch (error) {
            console.error("De accounts konden niet worden gelezen.", error);
            showToast(i18n.t("account.storageError"));
            return null;
        }
    }

    function readSettings() {
        try {
            const value = window.localStorage.getItem(settingsKey);
            if (!value) return { ...defaultSettings };
            const saved = JSON.parse(value);
            const settings = { ...defaultSettings, ...saved };
            if (!Object.hasOwn(saved, "textSize")) settings.textSize = saved.largeText ? "large" : "normal";
            if (typeof saved.animations !== "boolean") settings.animations = typeof saved.reduceMotion === "boolean" ? !saved.reduceMotion : true;
            if (!Object.hasOwn(saved, "density")) settings.density = saved.compact ? "compact" : "comfortable";
            if (
                !saved
                || !["standard", "high", "warm", "ocean"].includes(settings.contrast)
                || !["small", "normal", "large"].includes(settings.textSize)
                || typeof settings.animations !== "boolean"
                || typeof settings.notifications !== "boolean"
                || !["comfortable", "compact"].includes(settings.density)
                || !["private", "public"].includes(settings.profileVisibility)
                || !["dark", "light"].includes(settings.theme)
                || typeof settings.timezone !== "string"
                || !["index.html", "dranken.html", "snacks.html"].includes(settings.startPage)
            ) {
                throw new Error("De opgeslagen instellingen hebben een ongeldig formaat.");
            }
            new Intl.DateTimeFormat("en", { timeZone: settings.timezone });
            return settings;
        } catch (error) {
            console.error("De instellingen konden niet worden gelezen.", error);
            showToast(i18n.t("account.storageError"));
            return { ...defaultSettings };
        }
    }

    function applySettings(savedSettings) {
        document.documentElement.dataset.contrast = savedSettings.contrast;
        document.documentElement.dataset.textSize = savedSettings.textSize;
        document.documentElement.dataset.motion = savedSettings.animations ? "full" : "reduced";
        document.documentElement.dataset.theme = savedSettings.theme;
        document.documentElement.dataset.density = savedSettings.density;
        document.querySelectorAll("[data-setting]").forEach((control) => {
            if (control.type === "checkbox") control.checked = savedSettings[control.dataset.setting];
            else control.value = savedSettings[control.dataset.setting];
        });
        const profilePublic = document.querySelector("#profile-public");
        if (profilePublic) profilePublic.checked = savedSettings.profileVisibility === "public";
    }

    function saveSettings(savedSettings) {
        applySettings(savedSettings);
        try {
            window.localStorage.setItem(settingsKey, JSON.stringify(savedSettings));
        } catch (error) {
            console.error("De instellingen konden niet worden bewaard.", error);
            showToast(i18n.t("account.storageError"));
            return false;
        }
        window.dispatchEvent(new CustomEvent("settingschange", { detail: savedSettings }));
        return true;
    }

    function profileStorageKey(email) {
        return `studentencafe-profile:${email}`;
    }

    function emptyProfile() {
        return { name: "", firstName: "", lastName: "", username: "", phone: "", bio: "", photo: "" };
    }

    function readProfile(email) {
        try {
            const saved = window.localStorage.getItem(profileStorageKey(email));
            if (!saved) return emptyProfile();
            const value = JSON.parse(saved);
            if (
                typeof value.name !== "string"
                || typeof value.bio !== "string"
                || typeof value.photo !== "string"
                || (value.firstName !== undefined && typeof value.firstName !== "string")
                || (value.lastName !== undefined && typeof value.lastName !== "string")
                || (value.username !== undefined && typeof value.username !== "string")
                || (value.phone !== undefined && typeof value.phone !== "string")
                || (value.photo && !/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+=*$/.test(value.photo))
            ) {
                throw new Error("Het opgeslagen profiel heeft een ongeldig formaat.");
            }
            return { ...emptyProfile(), ...value };
        } catch (error) {
            console.error("Het profiel kon niet worden gelezen.", error);
            showToast(i18n.t("account.storageError"));
            return emptyProfile();
        }
    }

    function displayName() {
        return `${profile.firstName} ${profile.lastName}`.trim()
            || profile.name
            || profile.username
            || account?.email.split("@")[0]
            || "";
    }

    function renderPublicPreview() {
        const isPublic = settings.profileVisibility === "public";
        const publicPreview = document.querySelector("#profile-public-preview");
        publicPreview.hidden = !isPublic;
        document.querySelector("#profile-preview-name").textContent = displayName();
        document.querySelector("#profile-preview-bio").textContent = profile.bio;
        const previewPhoto = document.querySelector("#profile-preview-photo");
        previewPhoto.alt = displayName() || i18n.t("profile.photo");
        previewPhoto.hidden = !isPublic || !profile.photo;
        if (profile.photo) previewPhoto.src = profile.photo;
        else previewPhoto.removeAttribute("src");
    }

    function renderProfile() {
        const signedIn = Boolean(account);
        document.querySelector("#profile-email").value = signedIn ? account.email : "";
        document.querySelector("#profile-first-name").value = profile.firstName;
        document.querySelector("#profile-last-name").value = profile.lastName;
        document.querySelector("#profile-username").value = profile.username;
        document.querySelector("#profile-phone").value = profile.phone;
        document.querySelector("#profile-bio").value = profile.bio;
        const preview = document.querySelector("#profile-photo-preview");
        const placeholder = document.querySelector("#profile-photo-placeholder");
        preview.alt = displayName() || i18n.t("profile.photo");
        if (profile.photo) {
            preview.src = profile.photo;
            preview.hidden = false;
            placeholder.hidden = true;
        } else {
            preview.removeAttribute("src");
            preview.hidden = true;
            placeholder.hidden = false;
        }
        renderPublicPreview();
    }

    function updateAccount(savedAccount) {
        const signedIn = Boolean(savedAccount);
        accountForm.hidden = signedIn;
        signupForm.hidden = signedIn;
        passwordForm.hidden = !signedIn;
        document.querySelector("#account-settings-login-note").hidden = signedIn;
        accountProfile.hidden = !signedIn;
        accountLabel.textContent = i18n.t(signedIn ? "account.account" : "account.login");
        document.querySelectorAll("[data-account-signed-in]").forEach((item) => { item.hidden = !signedIn; });
        document.querySelectorAll("[data-account-signed-out]").forEach((item) => { item.hidden = signedIn; });
        document.querySelectorAll("[data-admin-open]").forEach((item) => {
            item.hidden = !signedIn || savedAccount.email.toLocaleLowerCase() !== "bailey.stroeken@gmail.com";
        });
        if (signedIn) {
            accountStatus.textContent = i18n.t("account.signedIn", { email: savedAccount.email });
            profile = readProfile(savedAccount.email);
        } else {
            profile = emptyProfile();
        }
        renderProfile();
    }

    function openTab(tabName) {
        const title = document.querySelector("#account-title");
        const titleKey = tabName === "signup" ? "account.signup" : "account.login";
        title.dataset.i18n = titleKey;
        title.textContent = i18n.t(titleKey);
        document.querySelectorAll("[data-account-tab]").forEach((tab) => {
            const active = tab.dataset.accountTab === tabName;
            tab.classList.toggle("active", active);
            tab.setAttribute("aria-selected", String(active));
            const panel = document.querySelector(`#account-panel-${tab.dataset.accountTab}`);
            if (panel) panel.hidden = !active;
        });
    }

    function closeAccountDropdown() {
        accountDropdown.hidden = true;
        accountMenuButton.setAttribute("aria-expanded", "false");
    }

    function openAccountTab(tabName) {
        if (!account && !["login", "signup"].includes(tabName)) tabName = "login";
        if (accountDialogs[tabName]) {
            renderProfile();
            accountDialogs[tabName].showModal();
            return;
        }
        openTab(tabName);
        accountDialog.showModal();
    }

    function createAccountDialog(tabName, titleKey) {
        const panel = document.querySelector(`#account-panel-${tabName}`);
        const dialog = document.createElement("dialog");
        dialog.className = "account-dialog account-panel-dialog";
        dialog.setAttribute("aria-labelledby", `${tabName}-dialog-title`);
        const closeForm = document.createElement("form");
        closeForm.method = "dialog";
        closeForm.className = "dialog-close-form";
        const closeButton = document.createElement("button");
        closeButton.className = "icon-close";
        closeButton.type = "submit";
        closeButton.value = "cancel";
        closeButton.dataset.i18nAriaLabel = "cart.close";
        closeButton.setAttribute("aria-label", i18n.t("cart.close"));
        closeButton.textContent = "×";
        closeForm.append(closeButton);
        const eyebrow = document.createElement("p");
        eyebrow.className = "eyebrow eyebrow-dark";
        eyebrow.dataset.i18n = "account.eyebrow";
        eyebrow.textContent = i18n.t("account.eyebrow");
        const heading = document.createElement("h2");
        heading.id = `${tabName}-dialog-title`;
        heading.dataset.i18n = titleKey;
        heading.textContent = i18n.t(titleKey);
        panel.hidden = false;
        panel.removeAttribute("role");
        panel.removeAttribute("aria-labelledby");
        dialog.append(closeForm, eyebrow, heading, panel);
        document.body.append(dialog);
        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) dialog.close();
        });
        return dialog;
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
        const hash = await window.crypto.subtle.deriveBits({
            name: "PBKDF2",
            salt,
            iterations: 120000,
            hash: "SHA-256"
        }, keyMaterial, 256);
        return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
    }

    function hexToBytes(value) {
        if (!/^(?:[0-9a-f]{2})+$/i.test(value)) throw new Error("Ongeldige opgeslagen salt.");
        return new Uint8Array(value.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)));
    }

    function persistSession(savedAccount) {
        try {
            window.localStorage.setItem(accountKey, JSON.stringify(savedAccount));
        } catch (error) {
            console.error("De accountsessie kon niet worden bewaard.", error);
            showToast(i18n.t("account.storageError"));
            return false;
        }
        account = savedAccount;
        updateAccount(account);
        return true;
    }

    function readPhoto(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.addEventListener("load", () => resolve(String(reader.result)));
            reader.addEventListener("error", () => reject(reader.error));
            reader.readAsDataURL(file);
        });
    }

    const profilePhotoInput = document.querySelector("#profile-photo");
    profilePhotoInput.addEventListener("change", async () => {
        const file = profilePhotoInput.files[0];
        if (!file) return;
        if (file.size > 512000) {
            profilePhotoInput.value = "";
            showToast(i18n.t("profile.photoTooLarge"));
            return;
        }
        if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
            profilePhotoInput.value = "";
            showToast(i18n.t("profile.invalidPhotoType"));
            return;
        }
        try {
            const preview = document.querySelector("#profile-photo-preview");
            preview.src = await readPhoto(file);
            preview.hidden = false;
            document.querySelector("#profile-photo-placeholder").hidden = true;
        } catch (error) {
            console.error("De profielfoto kon niet worden geladen.", error);
            showToast(i18n.t("account.storageError"));
        }
    });

    let settings = readSettings();
    let account = readAccount();
    accountDialogs.profile = createAccountDialog("profile", "account.profile");
    accountDialogs.settings = createAccountDialog("settings", "account.settings");
    accountDialogs.theme = createAccountDialog("theme", "account.theme");
    accountDialogs.wifi = createAccountDialog("wifi", "wifi.title");
    applySettings(settings);
    updateAccount(account);

    wifiQrForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const formData = new FormData(wifiQrForm);
        const ssid = String(formData.get("ssid")).trim();
        const security = String(formData.get("security"));
        const password = String(formData.get("password"));
        const status = document.querySelector("#wifi-qr-status");
        const output = document.querySelector("#wifi-qr-output");
        output.replaceChildren();
        if (security !== "nopass" && !password) {
            status.textContent = i18n.t("wifi.passwordRequired");
            return;
        }
        if (!window.QRCode) {
            status.textContent = i18n.t("wifi.generatorUnavailable");
            return;
        }
        const escapeWifiValue = (value) => value.replace(/([\\;,:"])/g, "\\$1");
        const payload = `WIFI:T:${security};S:${escapeWifiValue(ssid)};P:${security === "nopass" ? "" : escapeWifiValue(password)};;`;
        try {
            new window.QRCode(output, {
                text: payload,
                width: 220,
                height: 220,
                colorDark: "#0b172a",
                colorLight: "#ffffff",
                correctLevel: window.QRCode.CorrectLevel.M
            });
            status.textContent = i18n.t("wifi.generated");
        } catch (error) {
            console.error("De Wi-Fi QR-code kon niet worden gemaakt.", error);
            output.replaceChildren();
            status.textContent = i18n.t("wifi.generateError");
        }
    });
    accountDialogs.wifi.addEventListener("close", () => {
        wifiQrForm.reset();
        document.querySelector("#wifi-qr-output").replaceChildren();
        document.querySelector("#wifi-qr-status").textContent = "";
    });

    accountMenuButton.addEventListener("click", () => {
        const isOpen = !accountDropdown.hidden;
        accountDropdown.hidden = isOpen;
        accountMenuButton.setAttribute("aria-expanded", String(!isOpen));
    });

    document.addEventListener("click", (event) => {
        if (!event.target.closest(".account-menu-wrap")) closeAccountDropdown();
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeAccountDropdown();
    });

    document.querySelectorAll("[data-account-open]").forEach((button) => {
        button.addEventListener("click", () => {
            closeAccountDropdown();
            openAccountTab(button.dataset.accountOpen);
        });
        document.querySelectorAll("[data-admin-open]").forEach((button) => {
            button.addEventListener("click", closeAccountDropdown);
        });
    });

    document.querySelectorAll("[data-account-tab]").forEach((tab) => {
        tab.addEventListener("click", () => openTab(tab.dataset.accountTab));
    });

    function finishSignIn() {
        const currentPage = window.location.pathname.split("/").pop() || "index.html";
        accountDialog.close();
        if (currentPage !== settings.startPage) {
            window.location.assign(settings.startPage);
            return;
        }
        openAccountTab("profile");
    }

    function closeAccountDialogs() {
        accountDialog.close();
        Object.values(accountDialogs).forEach((dialog) => dialog.close());
    }

    function clearAdminSession() {
        try {
            window.sessionStorage.removeItem("studentencafe-admin-session");
        } catch (error) {
            console.error("De adminstatus kon niet worden verwijderd.", error);
        }
    }

    function switchAccount() {
        try {
            window.localStorage.removeItem(accountKey);
        } catch (error) {
            console.error("De accountsessie kon niet worden verwijderd.", error);
            showToast(i18n.t("account.storageError"));
            return;
        }
        account = null;
        clearAdminSession();
        updateAccount(account);
        closeAccountDialogs();
        openTab("login");
        accountDialog.showModal();
    }

    document.querySelector("#account-switch").addEventListener("click", switchAccount);

    document.querySelector("#account-delete").addEventListener("click", () => {
        if (!account || !window.confirm(i18n.t("account.deleteConfirm"))) return;
        const accounts = readAccounts();
        if (!accounts) return;
        try {
            window.localStorage.setItem(
                registeredAccountsKey,
                JSON.stringify(accounts.filter((savedAccount) => savedAccount.email !== account.email))
            );
            window.localStorage.removeItem(profileStorageKey(account.email));
            window.localStorage.removeItem(accountKey);
        } catch (error) {
            console.error("Het account kon niet worden verwijderd.", error);
            showToast(i18n.t("account.storageError"));
            return;
        }
        account = null;
        clearAdminSession();
        updateAccount(account);
        closeAccountDialogs();
        closeAccountDropdown();
        showToast(i18n.t("account.deleted"));
    });

    accountForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const formData = new FormData(accountForm);
        const email = String(formData.get("email")).trim().toLocaleLowerCase();
        const password = String(formData.get("password"));
        const savedAccounts = readAccounts();
        if (!savedAccounts) return;
        const savedAccount = savedAccounts.find((item) => item.email === email);
        if (!savedAccount) {
            showToast(i18n.t("account.invalidCredentials"));
            return;
        }
        try {
            const passwordHash = await hashPassword(password, hexToBytes(savedAccount.salt));
            if (passwordHash !== savedAccount.passwordHash) {
                showToast(i18n.t("account.invalidCredentials"));
                return;
            }
        } catch (error) {
            console.error("Het wachtwoord kon niet worden gecontroleerd.", error);
            showToast(i18n.t("account.cryptoError"));
            return;
        }
        if (persistSession({ email })) {
            accountForm.reset();
            showToast(i18n.t("account.loginSuccess"));
            finishSignIn();
        }
    });

    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!window.crypto || !window.crypto.subtle) {
            showToast(i18n.t("account.cryptoError"));
            return;
        }
        const formData = new FormData(signupForm);
        const email = String(formData.get("email")).trim().toLocaleLowerCase();
        const password = String(formData.get("password"));
        const confirmation = String(formData.get("confirmPassword"));
        if (password !== confirmation) {
            showToast(i18n.t("account.passwordsMismatch"));
            return;
        }
        const savedAccounts = readAccounts();
        if (!savedAccounts) return;
        if (savedAccounts.some((savedAccount) => savedAccount.email === email)) {
            showToast(i18n.t("account.signupExists"));
            return;
        }

        let salt;
        let passwordHash;
        try {
            salt = window.crypto.getRandomValues(new Uint8Array(16));
            passwordHash = await hashPassword(password, salt);
        } catch (error) {
            console.error("Het wachtwoord kon niet veilig worden verwerkt.", error);
            showToast(i18n.t("account.cryptoError"));
            return;
        }

        try {
            const saltHex = Array.from(salt, (byte) => byte.toString(16).padStart(2, "0")).join("");
            const updatedAccounts = [...savedAccounts, { email, salt: saltHex, passwordHash }];
            window.localStorage.setItem(registeredAccountsKey, JSON.stringify(updatedAccounts));
            if (!persistSession({ email })) return;
            signupForm.reset();
            showToast(i18n.t("account.signupSuccess"));
            finishSignIn();
        } catch (error) {
            console.error("Het account kon niet worden aangemaakt.", error);
            showToast(i18n.t("account.storageError"));
        }
    });

    profileForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!account) {
            openAccountTab("login");
            return;
        }
        const photoInput = profilePhotoInput;
        if (photoInput.files[0] && photoInput.files[0].size > 512000) {
            showToast(i18n.t("profile.photoTooLarge"));
            return;
        }
        if (photoInput.files[0] && !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(photoInput.files[0].type)) {
            showToast(i18n.t("profile.invalidPhotoType"));
            return;
        }
        try {
            if (photoInput.files[0]) profile.photo = await readPhoto(photoInput.files[0]);
            const formData = new FormData(profileForm);
            profile.firstName = String(formData.get("firstName")).trim();
            profile.lastName = String(formData.get("lastName")).trim();
            profile.username = String(formData.get("username")).trim();
            profile.phone = String(formData.get("phone")).trim();
            profile.name = `${profile.firstName} ${profile.lastName}`.trim() || profile.username;
            profile.bio = String(formData.get("bio")).trim();
            settings.profileVisibility = document.querySelector("#profile-public").checked ? "public" : "private";
            window.localStorage.setItem(profileStorageKey(account.email), JSON.stringify(profile));
            if (!saveSettings(settings)) return;
            renderProfile();
            showToast(i18n.t("profile.saved"));
        } catch (error) {
            console.error("Het profiel kon niet worden bewaard.", error);
            showToast(i18n.t("account.storageError"));
        }
    });

    document.querySelector("#profile-public").addEventListener("change", (event) => {
        settings.profileVisibility = event.target.checked ? "public" : "private";
        if (saveSettings(settings)) renderPublicPreview();
    });

    passwordForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!account) return;
        const formData = new FormData(passwordForm);
        const currentPassword = String(formData.get("currentPassword"));
        const newPassword = String(formData.get("newPassword"));
        const confirmation = String(formData.get("confirmPassword"));
        if (newPassword !== confirmation) {
            showToast(i18n.t("account.passwordsMismatch"));
            return;
        }
        const savedAccounts = readAccounts();
        if (!savedAccounts) return;
        const accountIndex = savedAccounts.findIndex((savedAccount) => savedAccount.email === account.email);
        if (accountIndex < 0) {
            showToast(i18n.t("account.invalidCredentials"));
            return;
        }
        let updatedAccount;
        try {
            const savedAccount = savedAccounts[accountIndex];
            if (await hashPassword(currentPassword, hexToBytes(savedAccount.salt)) !== savedAccount.passwordHash) {
                showToast(i18n.t("account.invalidCredentials"));
                return;
            }
            const salt = window.crypto.getRandomValues(new Uint8Array(16));
            updatedAccount = {
                ...savedAccount,
                salt: Array.from(salt, (byte) => byte.toString(16).padStart(2, "0")).join(""),
                passwordHash: await hashPassword(newPassword, salt)
            };
        } catch (error) {
            console.error("Het wachtwoord kon niet worden verwerkt.", error);
            showToast(i18n.t("account.cryptoError"));
            return;
        }
        try {
            savedAccounts[accountIndex] = updatedAccount;
            window.localStorage.setItem(registeredAccountsKey, JSON.stringify(savedAccounts));
            passwordForm.reset();
            showToast(i18n.t("settings.passwordChanged"));
        } catch (error) {
            console.error("Het wachtwoord kon niet worden gewijzigd.", error);
            showToast(i18n.t("account.storageError"));
        }
    });

    document.querySelectorAll("[data-setting]").forEach((control) => {
        control.addEventListener("change", () => {
            settings = {
                ...settings,
                [control.dataset.setting]: control.type === "checkbox" ? control.checked : control.value
            };
            if (control.dataset.setting === "profileVisibility") {
                document.querySelector("#profile-public").checked = settings.profileVisibility === "public";
            }
            if (saveSettings(settings) && control.dataset.setting === "profileVisibility") renderPublicPreview();
        });
    });

    document.querySelector("#settings-reset").addEventListener("click", () => {
        settings = { ...defaultSettings };
        if (!saveSettings(settings) || !i18n.setLanguage("nl")) {
            showToast(i18n.t("account.storageError"));
            return;
        }
        renderProfile();
        showToast(i18n.t("settings.resetSuccess"));
    });

    document.querySelector("#account-logout").addEventListener("click", () => {
        try {
            window.localStorage.removeItem(accountKey);
        } catch (error) {
            console.error("De accountsessie kon niet worden verwijderd.", error);
            showToast(i18n.t("account.storageError"));
            return;
        }
        account = null;
        clearAdminSession();
        updateAccount(account);
        closeAccountDropdown();
        openTab("login");
        closeAccountDialogs();
        showToast(i18n.t("account.logoutSuccess"));
    });

    window.addEventListener("languagechange", () => {
        accountLabel.textContent = i18n.t(account ? "account.account" : "account.login");
        if (account) accountStatus.textContent = i18n.t("account.signedIn", { email: account.email });
        document.querySelector("#profile-photo-preview").alt = displayName() || i18n.t("profile.photo");
    });
    accountDialog.addEventListener("click", (event) => {
        if (event.target === accountDialog) accountDialog.close();
    });
})();
