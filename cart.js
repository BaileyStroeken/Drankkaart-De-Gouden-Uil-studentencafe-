(() => {
    const storageKey = "studentencafe-bestelling";
    const windowNamePrefix = "studentencafe-cart:";
    const usesWindowName = window.location.protocol === "file:";
    const billsStorageKey = "studentencafe-open-bills";
    const cartDialog = document.querySelector("#cart-dialog");
    const cartItems = document.querySelector("#cart-items");
    const cartCount = document.querySelector("#cart-count");
    const cartTotal = document.querySelector("#cart-total");
    const toast = document.querySelector("#toast");
    const billDialog = document.querySelector("#bill-dialog");
    const billItems = document.querySelector("#bill-items");
    const i18n = window.cafeI18n;
    let toastTimer;
    let bills = [];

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

    function loadBills() {
        try {
            const value = window.localStorage.getItem(billsStorageKey);
            if (!value) return [];
            const savedBills = JSON.parse(value);
            if (!Array.isArray(savedBills) || savedBills.some((bill) => (
                !bill
                || typeof bill.id !== "string"
                || typeof bill.createdAt !== "string"
                || !["open", "paid"].includes(bill.status)
                || !Array.isArray(bill.items)
                || Number.isNaN(Date.parse(bill.createdAt))
            ))) {
                throw new Error("De opgeslagen rekeningen hebben een ongeldig formaat.");
            }
            savedBills.forEach((bill) => { bill.items = readItems(JSON.stringify(bill.items)); });
            return savedBills;
        } catch (error) {
            console.error("De open rekeningen konden niet worden gelezen.", error);
            showToast(i18n.t("bill.storageError"));
            return [];
        }
    }

    function saveBills(savedBills) {
        try {
            window.localStorage.setItem(billsStorageKey, JSON.stringify(savedBills));
            bills = savedBills;
            return true;
        } catch (error) {
            console.error("De open rekening kon niet worden bewaard.", error);
            showToast(i18n.t("bill.storageError"));
            return false;
        }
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
    bills = loadBills();

    function saveItems() {
        try {
            const value = JSON.stringify(items);
            if (usesWindowName) {
                window.name = `${windowNamePrefix}${value}`;
                return true;
            }
            window.localStorage.setItem(storageKey, value);
            return true;
        } catch (error) {
            console.error("De bestelling kon niet in browseropslag worden bewaard.", error);
            showToast("Je bestelling kan niet worden bewaard tussen pagina's. Controleer je browserinstellingen.");
            return false;
        }
    }

    function openBill(bill) {
        const billMeta = document.querySelector("#bill-meta");
        billMeta.dataset.billId = bill.id;
        billMeta.textContent = i18n.t("bill.reference", {
            id: bill.id,
            date: new Intl.DateTimeFormat(i18n.locale(), { dateStyle: "medium", timeStyle: "short" }).format(new Date(bill.createdAt))
        });
        billItems.replaceChildren();
        bill.items.forEach((item) => {
            const row = document.createElement("div");
            row.className = "cart-row";
            const name = document.createElement("strong");
            name.className = "cart-row-name";
            const baseName = i18n.language() === "en" ? item.product.nameEn || item.product.name : item.product.name;
            const variant = item.product.variantKey === "cream"
                ? ` (${i18n.t(item.product.variant === "with" ? "order.withCream" : "order.withoutCream")})`
                : "";
            name.textContent = `${baseName}${variant} × ${item.quantity}`;
            const detail = document.createElement("span");
            detail.className = "cart-row-detail";
            detail.textContent = `${item.quantity} × ${formatPrice(item.product.price)}`;
            const price = document.createElement("span");
            price.className = "cart-row-price";
            price.textContent = formatPrice(item.product.price * item.quantity);
            row.append(name, detail, price);
            billItems.append(row);
        });
        document.querySelector("#bill-total").textContent = formatPrice(
            bill.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
        );
        billDialog.showModal();
    }

    function renderOpenBills() {
        const openBills = bills.filter((bill) => bill.status === "open");
        const button = document.querySelector("#show-open-bill");
        button.hidden = openBills.length === 0;
        button.textContent = i18n.t("cart.openBills", { count: openBills.length });
        button.dataset.latestBill = openBills[openBills.length - 1]?.id || "";
    }

    function render() {
        const count = items.reduce((total, item) => total + item.quantity, 0);
        const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
        cartCount.textContent = String(count);
        cartCount.setAttribute("aria-label", i18n.t("cart.products", { count }));
        cartTotal.textContent = formatPrice(total);
        renderOpenBills();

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
            const baseName = i18n.language() === "en" ? item.product.nameEn || item.product.name : item.product.name;
            const variant = item.product.variantKey === "cream"
                ? ` (${i18n.t(item.product.variant === "with" ? "order.withCream" : "order.withoutCream")})`
                : "";
            const productName = `${baseName}${variant}`;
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

    function add(product, quantity, kindLabel, options = {}) {
        const variantKey = typeof options.variantKey === "string" ? options.variantKey : "";
        const variant = typeof options.variant === "string" ? options.variant : "";
        const key = `${kindLabel}:${product.id}:${variantKey ? `${variantKey}-${variant}` : "default"}`;
        const existingItem = items.find((item) => item.key === key);
        const storedProduct = {
            id: product.id,
            name: product.name,
            nameEn: i18n.productText(product, "name"),
            price: product.price,
            kindLabel,
            kindKey: kindLabel,
            variantKey,
            variant
        };

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            items.push({ key, product: storedProduct, quantity });
        }

        saveItems();
        render();
        const option = variantKey === "cream"
            ? ` (${i18n.t(variant === "with" ? "order.withCream" : "order.withoutCream")})`
            : "";
        showToast(i18n.t("cart.added", { quantity, name: `${i18n.productText(product, "name")}${option}` }));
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
    document.querySelector("#show-open-bill").addEventListener("click", (event) => {
        const bill = bills.find((item) => item.id === event.currentTarget.dataset.latestBill);
        if (!bill) return;
        cartDialog.close();
        openBill(bill);
    });
    document.querySelector("#close-bill").addEventListener("click", () => billDialog.close());
    document.querySelector("#mark-bill-paid").addEventListener("click", () => {
        const billId = document.querySelector("#bill-meta").dataset.billId;
        const bill = bills.find((entry) => entry.id === billId && entry.status === "open");
        if (!bill) {
            showToast(i18n.t("bill.notOpen"));
            return;
        }
        const updatedBills = bills.map((entry) => entry.id === billId ? { ...entry, status: "paid" } : entry);
        if (!saveBills(updatedBills)) return;
        renderOpenBills();
        billDialog.close();
        showToast(i18n.t("bill.markedPaid"));
    });

    document.querySelector("#confirm-order").addEventListener("click", () => {
        if (items.length === 0) {
            cartDialog.close();
            showToast(i18n.t("cart.emptyConfirm"));
            return;
        }
        const priorBills = bills;
        const priorItems = items;
        const existingBill = bills.find((entry) => entry.status === "open");
        let bill;
        let updatedBills;
        if (existingBill) {
            bill = {
                ...existingBill,
                items: existingBill.items.map((item) => ({
                    ...item,
                    product: { ...item.product }
                }))
            };
            items.forEach((item) => {
                const matchingItem = bill.items.find((entry) => entry.key === item.key);
                if (matchingItem) matchingItem.quantity += item.quantity;
                else bill.items.push({ ...item, product: { ...item.product } });
            });
            updatedBills = bills.map((entry) => entry.id === bill.id ? bill : entry);
        } else {
            bill = {
                id: `GU-${Date.now()}`,
                createdAt: new Date().toISOString(),
                status: "open",
                items: JSON.parse(JSON.stringify(items))
            };
            updatedBills = [...bills, bill];
        }
        if (!saveBills(updatedBills)) return;
        items = [];
        if (!saveItems()) {
            items = priorItems;
            if (!saveBills(priorBills)) console.error("De rekening kon na een fout bij het legen van de winkelwagen niet worden teruggedraaid.");
            render();
            return;
        }
        render();
        cartDialog.close();
        openBill(bill);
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

    window.addEventListener("storage", (event) => {
        if (event.key !== billsStorageKey) return;
        bills = loadBills();
        renderOpenBills();
    });

    window.addEventListener("languagechange", render);
    render();
})();
