(() => {
    const storageKey = "studentencafe-bestelling";
    const windowNamePrefix = "studentencafe-cart:";
    const usesWindowName = window.location.protocol === "file:";
    const cartDialog = document.querySelector("#cart-dialog");
    const cartItems = document.querySelector("#cart-items");
    const cartCount = document.querySelector("#cart-count");
    const cartTotal = document.querySelector("#cart-total");
    const toast = document.querySelector("#toast");
    const i18n = window.cafeI18n;
    let toastTimer;

    const formatPrice = (price) => new Intl.NumberFormat(i18n.locale(), {
        style: "currency",
        currency: "EUR"
    }).format(price);

    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3000);
    }

    function readItems(value) {
        if (!value) return [];
        const items = JSON.parse(value);
        if (!Array.isArray(items)) throw new Error("De opgeslagen bestelling heeft een ongeldig formaat.");
        items.forEach((item) => {
            if (
                typeof item.key !== "string"
                || !item.product
                || typeof item.product.id !== "string"
                || typeof item.product.name !== "string"
                || typeof item.product.price !== "number"
                || typeof item.product.kindLabel !== "string"
                || !Number.isInteger(item.quantity)
                || item.quantity < 1
            ) {
                throw new Error("De opgeslagen bestelling bevat een ongeldig product.");
            }
        });
        return items;
    }

    function loadItems(value) {
        try {
            if (arguments.length > 0) return readItems(value);
            if (usesWindowName) {
                return readItems(window.name.startsWith(windowNamePrefix) ? window.name.slice(windowNamePrefix.length) : null);
            }
            return readItems(window.localStorage.getItem(storageKey));
        } catch (error) {
            console.error("De gedeelde bestelling kon niet worden gelezen.", error);
            showToast("Je opgeslagen bestelling kon niet worden gelezen. De winkelwagen is opnieuw gestart.");
            try {
                window.localStorage.removeItem(storageKey);
            } catch (storageError) {
                console.error("De ongeldige bestelling kon niet uit browseropslag worden verwijderd.", storageError);
            }
            return [];
        }
    }

    let items = loadItems();

    function saveItems() {
        try {
            const value = JSON.stringify(items);
            if (usesWindowName) {
                window.name = `${windowNamePrefix}${value}`;
                return;
            }
            window.localStorage.setItem(storageKey, value);
        } catch (error) {
            console.error("De bestelling kon niet in browseropslag worden bewaard.", error);
            showToast("Je bestelling kan niet worden bewaard tussen pagina's. Controleer je browserinstellingen.");
        }
    }

    function render() {
        const count = items.reduce((total, item) => total + item.quantity, 0);
        const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
        cartCount.textContent = String(count);
        cartCount.setAttribute("aria-label", i18n.t("cart.products", { count }));
        cartTotal.textContent = formatPrice(total);

        if (items.length === 0) {
            cartItems.innerHTML = "";
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "cart-empty";
            emptyMessage.textContent = i18n.t("cart.empty");
            cartItems.append(emptyMessage);
            return;
        }

        cartItems.innerHTML = "";
        items.forEach((item) => {
            const row = document.createElement("div");
            row.className = "cart-row";

            const name = document.createElement("strong");
            name.className = "cart-row-name";
            const productName = i18n.language() === "en" ? item.product.nameEn || item.product.name : item.product.name;
            const kindLabel = item.product.kindKey
                ? i18n.t(item.product.kindKey === "Drank" ? "menu.drink" : "menu.snack")
                : item.product.kindLabel;
            name.textContent = `${kindLabel}: ${productName} × ${item.quantity}`;

            const detail = document.createElement("span");
            detail.className = "cart-row-detail";
            detail.textContent = `${item.quantity} × ${formatPrice(item.product.price)}`;

            const price = document.createElement("span");
            price.className = "cart-row-price";
            price.textContent = formatPrice(item.product.price * item.quantity);

            const removeButton = document.createElement("button");
            removeButton.className = "cart-remove";
            removeButton.type = "button";
            removeButton.dataset.remove = item.key;
            removeButton.setAttribute("aria-label", i18n.t("cart.removeLabel", { name: productName }));
            removeButton.textContent = i18n.t("cart.remove");

            row.append(name, detail, price, removeButton);
            cartItems.append(row);
        });
    }

    function add(product, quantity, kindLabel) {
        const key = `${kindLabel}:${product.id}`;
        const existingItem = items.find((item) => item.key === key);
        const storedProduct = {
            id: product.id,
            name: product.name,
            nameEn: i18n.productText(product, "name"),
            price: product.price,
            kindLabel,
            kindKey: kindLabel
        };

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            items.push({ key, product: storedProduct, quantity });
        }

        saveItems();
        render();
        showToast(i18n.t("cart.added", { quantity, name: i18n.productText(product, "name") }));
    }

    window.cafeCart = Object.freeze({ add });

    document.querySelector("#open-cart").addEventListener("click", () => {
        render();
        cartDialog.showModal();
    });

    cartItems.addEventListener("click", (event) => {
        const button = event.target.closest("[data-remove]");
        if (!button) return;
        items = items.filter((item) => item.key !== button.dataset.remove);
        saveItems();
        render();
    });

    document.querySelector("#continue-shopping").addEventListener("click", () => cartDialog.close());

    document.querySelector("#confirm-order").addEventListener("click", () => {
        if (items.length === 0) {
            cartDialog.close();
            showToast(i18n.t("cart.emptyConfirm"));
            return;
        }
        items = [];
        saveItems();
        render();
        cartDialog.close();
        showToast(i18n.t("cart.confirmed"));
    });

    document.querySelectorAll("dialog").forEach((dialog) => {
        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) dialog.close();
        });
    });

    window.addEventListener("storage", (event) => {
        if (usesWindowName) return;
        if (event.key !== storageKey) return;
        items = loadItems(event.newValue);
        render();
    });

    window.addEventListener("languagechange", render);
    render();
})();
