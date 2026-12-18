const drinkItems = [
    { id: "koffie", name: "Koffie", category: "warm", categoryLabel: "Warm", volume: "12 cl", price: 2.20, available: true, popularity: 12, description: "Een volle, aromatische koffie. Een fijne klassieker voor elk moment.", image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80", alt: "Vers ingeschonken koffie op tafel" },
    { id: "cappuccino", name: "Cappuccino", category: "warm", categoryLabel: "Warm", volume: "15 cl", price: 2.80, available: true, popularity: 11, description: "Espresso met zacht, romig melkschuim. Een heerlijke koffiepauze.", image: "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=800&q=80", alt: "Cappuccino met melkschuim" },
    { id: "thee", name: "Thee", category: "warm", categoryLabel: "Warm", volume: "20 cl", price: 2.10, available: true, popularity: 8, description: "Een verwarmend kopje thee, ideaal om even rustig van te genieten.", image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80", alt: "Warme thee in een theekop" },
    { id: "warme-chocolademelk", name: "Warme chocolademelk", category: "warm", categoryLabel: "Warm", volume: "20 cl", price: 2.90, available: true, popularity: 9, description: "Rijke chocoladesmaak in een heerlijk warme, zachte drank.", image: "https://images.unsplash.com/photo-1517578239113-b03992dcdd25?auto=format&fit=crop&w=800&q=80", alt: "Warme chocoladedrank" },
    { id: "espresso", name: "Espresso", category: "warm", categoryLabel: "Warm", volume: "5 cl", price: 2.10, available: true, popularity: 8, description: "Een klein kopje krachtige koffie met een volle, aromatische smaak.", image: "https://images.unsplash.com/photo-1559496417-e7f25cb247f3?auto=format&fit=crop&w=800&q=80", alt: "Klein glas krachtige zwarte koffie" },
    { id: "latte-macchiato", name: "Latte macchiato", category: "warm", categoryLabel: "Warm", volume: "20 cl", price: 3.20, available: true, popularity: 7, description: "Zachte espresso met warme melk en een luchtige schuimlaag.", image: "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=800&q=80", alt: "Latte macchiato met melkschuim" },
    { id: "cola", name: "Cola", category: "fris", categoryLabel: "Fris", volume: "33 cl", price: 2.50, available: true, popularity: 10, description: "Verfrissend, bruisend en lekker koud geserveerd.", image: "https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=800&q=80", alt: "Koud glas cola met ijs" },
    { id: "fanta", name: "Fanta", category: "fris", categoryLabel: "Fris", volume: "33 cl", price: 2.50, available: true, popularity: 7, description: "Fruitige sinaasappelsmaak met een sprankelende bubbel.", image: "https://images.unsplash.com/photo-1650460069032-3c410224fe55?auto=format&fit=crop&w=800&q=80", alt: "Glas sinaasappelsap met verse sinaasappel" },
    { id: "ice-tea", name: "Ice tea", category: "fris", categoryLabel: "Fris", volume: "33 cl", price: 2.50, available: true, popularity: 9, description: "Verfrissende ijsthee met een zachte, lichtzoete smaak.", image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80", alt: "Glas verfrissende ijsthee" },
    { id: "plat-water", name: "Plat water", category: "fris", categoryLabel: "Fris", volume: "50 cl", price: 1.90, available: true, popularity: 6, description: "Lekker fris en puur water om je dorst te lessen.", image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=800&q=80", alt: "Fles helder water" },
    { id: "fruitsap-sinaas", name: "Fruitsap sinaas", category: "fris", categoryLabel: "Fris", volume: "25 cl", price: 2.70, available: false, popularity: 5, description: "Fruitig sinaasappelsap met een frisse, zonnige smaak.", image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=800&q=80", alt: "Vers sinaasappelsap" },
    { id: "bruiswater", name: "Bruiswater", category: "fris", categoryLabel: "Fris", volume: "50 cl", price: 1.90, available: true, popularity: 6, description: "Fris bruisend water, gekoeld geserveerd.", image: "https://images.unsplash.com/photo-1638688569176-5b6db19f9d2a?auto=format&fit=crop&w=800&q=80", alt: "Fles gekoeld bruiswater" },
    { id: "citroenlimonade", name: "Citroenlimonade", category: "fris", categoryLabel: "Fris", volume: "33 cl", price: 2.50, available: true, popularity: 7, description: "Verfrissende limonade met een lichte citrustoets.", image: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?auto=format&fit=crop&w=800&q=80", alt: "Glazen limonade met citroen" },
    { id: "pils", name: "Pils", category: "bier", categoryLabel: "Bier", volume: "25 cl", alcohol: 5, price: 2.40, available: true, popularity: 10, description: "Een frisse pils met een zachte afdronk, klassiek en doordrinkbaar.", image: "https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=800&q=80", alt: "Glas goudkleurig pilsbier" },
    { id: "blond-bier", name: "Blond bier", category: "bier", categoryLabel: "Bier", volume: "33 cl", alcohol: 6.5, price: 3.40, available: true, popularity: 8, description: "Een karaktervol blond bier met een zachte, licht fruitige smaak.", image: "https://images.unsplash.com/photo-1535958636474-b021ee887b13?auto=format&fit=crop&w=800&q=80", alt: "Blond bier in een glas" },
    { id: "fruitbier", name: "Fruitbier", category: "bier", categoryLabel: "Bier", volume: "25 cl", alcohol: 3.2, price: 3.20, available: true, popularity: 7, description: "Een fruitig bier met een verfrissende, lichtzoete toets.", image: "https://images.unsplash.com/photo-1597930715511-bc6248bba27b?auto=format&fit=crop&w=800&q=80", alt: "Robijnrood fruitbier met een schuimkraag" },
    { id: "radler", name: "Radler", category: "bier", categoryLabel: "Bier", volume: "25 cl", alcohol: 2, price: 2.80, available: true, popularity: 7, description: "Een lichte mix van pils en citroenlimonade, fris en fruitig.", image: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?auto=format&fit=crop&w=800&q=80", alt: "Frisse citroenlimonade met citroenschijfjes" },
    { id: "duvel", name: "Duvel", category: "bier", categoryLabel: "Bier", volume: "33 cl", alcohol: 8.5, price: 4.00, available: true, popularity: 6, description: "Een bekend Belgisch blond speciaalbier met een uitgesproken karakter.", image: "https://images.unsplash.com/photo-1535958636474-b021ee887b13?auto=format&fit=crop&w=800&q=80", alt: "Goudkleurig Belgisch blond bier" },
    { id: "energiedrank", name: "Monster Energy", category: "energiedrank", categoryLabel: "Energiedrank", volume: "50 cl", price: 3.20, available: true, popularity: 8, description: "Een gekoelde energiedrank met een frisse, lichtzoete smaak.", image: "https://images.unsplash.com/photo-1634693654243-a4f03785cba4?auto=format&fit=crop&w=800&q=80", alt: "Blikje Monster Energy" },
    { id: "rode-wijn", name: "Rode wijn", category: "wijn", categoryLabel: "Wijn", volume: "15 cl", alcohol: 12.5, price: 3.50, available: true, popularity: 5, description: "Een glas fruitige rode wijn, geserveerd op keldertemperatuur.", image: "https://images.unsplash.com/photo-1765850258962-61c55ba2be3b?auto=format&fit=crop&w=800&q=80", alt: "Glazen rode en roséwijn" },
    { id: "rose", name: "Rosé", category: "wijn", categoryLabel: "Wijn", volume: "15 cl", alcohol: 12, price: 3.50, available: true, popularity: 5, description: "Een licht en fruitig glas rosé, gekoeld geserveerd.", image: "https://images.unsplash.com/photo-1765850258962-61c55ba2be3b?auto=format&fit=crop&w=800&q=80", alt: "Glazen rode en roséwijn" }
];

const menuConfig = window.menuConfig || {
    items: drinkItems,
    categoryNames: { warm: "Warme dranken", fris: "Fris", bier: "Bier", wijn: "Wijn", energiedrank: "Energiedrank" },
    singular: "drankje",
    plural: "drankjes",
    noun: "drank",
    nounPlural: "dranken",
    cartLabel: "Drank"
};
const drinks = menuConfig.items;
const cafeCart = window.cafeCart;
const i18n = window.cafeI18n;
const grid = document.querySelector("#drink-grid");
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const resultsLabel = document.querySelector("#results-label");
const emptyState = document.querySelector("#empty-state");
const orderDialog = document.querySelector("#order-dialog");
const quantitySelect = document.querySelector("#quantity-select");
const quantityHint = document.querySelector("#quantity-hint");
let activeFilter = "all";
let selectedDrink = null;
let orderScrollY = 0;
const availabilityKey = "studentencafe-product-availability";
const creamOptionRow = document.querySelector("#cream-option-row");
const creamSelect = document.querySelector("#cream-select");

const formatPrice = (price) => new Intl.NumberFormat(i18n.locale(), { style: "currency", currency: "EUR" }).format(price);

function showAvailabilityError() {
    const toast = document.querySelector("#toast");
    if (!toast) return;
    toast.textContent = i18n.t("admin.productsStorageError");
    toast.classList.add("visible");
    window.setTimeout(() => toast.classList.remove("visible"), 3000);
}

function applyAvailabilityOverrides() {
    try {
        const saved = window.localStorage.getItem(availabilityKey);
        if (!saved) return;
        const overrides = JSON.parse(saved);
        if (!overrides || Array.isArray(overrides) || typeof overrides !== "object"
            || Object.values(overrides).some((available) => typeof available !== "boolean")) {
            throw new Error("De productbeschikbaarheid heeft een ongeldig formaat.");
        }
        drinks.forEach((drink) => {
            if (Object.hasOwn(overrides, drink.id)) drink.available = overrides[drink.id];
        });
    } catch (error) {
        console.error("De productbeschikbaarheid kon niet worden gelezen.", error);
        showAvailabilityError();
    }
}

function renderDrinks() {
    const locale = i18n.locale();
    const searchTerm = searchInput.value.trim().toLocaleLowerCase(locale);
    const visibleDrinks = drinks
        .filter((drink) => activeFilter === "all" || drink.category === activeFilter)
        .filter((drink) => `${i18n.productText(drink, "name")} ${i18n.productText(drink, "categoryLabel")} ${i18n.productText(drink, "description")}`.toLocaleLowerCase(locale).includes(searchTerm))
        .sort((a, b) => {
            if (sortSelect.value === "price-asc") return a.price - b.price || i18n.productText(a, "name").localeCompare(i18n.productText(b, "name"), locale);
            if (sortSelect.value === "price-desc") return b.price - a.price || i18n.productText(a, "name").localeCompare(i18n.productText(b, "name"), locale);
            if (sortSelect.value === "name") return i18n.productText(a, "name").localeCompare(i18n.productText(b, "name"), locale);
            return b.popularity - a.popularity || i18n.productText(a, "name").localeCompare(i18n.productText(b, "name"), locale);
        });

    grid.innerHTML = visibleDrinks.map((drink) => `
        <article class="drink-card">
            <div class="drink-photo">
                <img src="${drink.image}" alt="${i18n.productText(drink, "alt")}" loading="lazy">
                <span class="category-tag ${drink.category}">${i18n.productText(drink, "categoryLabel")}</span>
                <span class="availability-tag${drink.available ? "" : " unavailable"}">${i18n.t(drink.available ? "menu.available" : "menu.unavailable")}</span>
            </div>
            <div class="drink-info">
                <div class="drink-topline"><h3>${i18n.productText(drink, "name")}</h3><span class="drink-price">${formatPrice(drink.price)}</span></div>
                <p class="drink-description">${i18n.productText(drink, "description")}</p>
                <div class="drink-meta"><span class="volume"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h8l-1 12H5L4 2Zm1 3h6"/></svg>${drink.volume}${drink.alcohol ? ` · ~${drink.alcohol}% vol` : ""}</span><span>${i18n.t(`category.${drink.category}`)}</span></div>
                <button class="order-button" type="button" data-order="${drink.id}" ${drink.available ? "" : "disabled"}>${drink.available ? i18n.t(menuConfig.cartLabel === "Drank" ? "menu.orderDrink" : "menu.orderSnack") : i18n.t("menu.notAvailable")}</button>
            </div>
        </article>
    `).join("");

    grid.querySelectorAll(".drink-photo img").forEach((image) => {
        image.addEventListener("error", () => {
            image.closest(".drink-photo").classList.add("image-fallback");
            image.remove();
        }, { once: true });
    });
    const countKey = menuConfig.cartLabel === "Drank" ? "menu.drinksCount" : "menu.snacksCount";
    resultsLabel.textContent = `${visibleDrinks.length} ${i18n.t(visibleDrinks.length === 1 ? countKey : `${countKey}Plural`)}`;
    emptyState.hidden = visibleDrinks.length > 0;
    grid.hidden = visibleDrinks.length === 0;
}

function updateOrderDialog() {
    if (!selectedDrink) return;
    const singular = i18n.t(`menu.${menuConfig.cartLabel === "Drank" ? "drink" : "snack"}`);
    const plural = i18n.t(`menu.${menuConfig.cartLabel === "Drank" ? "drinkPlural" : "snackPlural"}`);
    const quantity = Math.max(1, Number(quantitySelect.value) || 1);
    const cream = selectedDrink.id === "warme-chocolademelk";
    creamOptionRow.hidden = !cream;
    if (!cream) creamSelect.value = "without";
    const creamLabel = cream && creamSelect.value === "with" ? ` · ${i18n.t("order.withCream")}` : "";
    document.querySelector("#dialog-product").textContent = `${i18n.productText(selectedDrink, "name")}${creamLabel} · ${formatPrice(selectedDrink.price)} per ${singular}`;
    quantitySelect.innerHTML = Array.from({ length: 12 }, (_, index) => {
        const quantity = index + 1;
        const label = quantity === 1
            ? i18n.t("order.one", { item: singular }).replace(/\.$/, "")
            : `${quantity} ${plural}`;
        return `<option value="${quantity}">${label}</option>`;
    }).join("");
    quantitySelect.value = String(quantity);
    quantityHint.textContent = quantity === 1
        ? i18n.t("order.one", { item: singular })
        : i18n.t("order.many", { quantity, items: plural, price: formatPrice(selectedDrink.price * quantity) });
}

function openOrderDialog(drink) {
    selectedDrink = drink;
    orderScrollY = window.scrollY;
    if (drink.id === "warme-chocolademelk") creamSelect.value = "without";
    updateOrderDialog();
    orderDialog.showModal();
}

document.querySelectorAll(".filter-button").forEach((button) => {
    button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;
        document.querySelectorAll(".filter-button").forEach((filterButton) => {
            const isActive = filterButton === button;
            filterButton.classList.toggle("active", isActive);
            filterButton.setAttribute("aria-pressed", String(isActive));
        });
        renderDrinks();
    });
});

searchInput.addEventListener("input", renderDrinks);
sortSelect.addEventListener("change", renderDrinks);

grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-order]");
    if (!button) return;
    const drink = drinks.find((item) => item.id === button.dataset.order);
    if (drink && drink.available) openOrderDialog(drink);
});

quantitySelect.addEventListener("change", () => {
    const quantity = Number(quantitySelect.value);
    const singular = i18n.t(`menu.${menuConfig.cartLabel === "Drank" ? "drink" : "snack"}`);
    const plural = i18n.t(`menu.${menuConfig.cartLabel === "Drank" ? "drinkPlural" : "snackPlural"}`);
    quantityHint.textContent = quantity === 1
        ? i18n.t("order.one", { item: singular })
        : i18n.t("order.many", { quantity, items: plural, price: formatPrice(selectedDrink.price * quantity) });
});

document.querySelector("#add-to-cart").addEventListener("click", () => {
    if (!selectedDrink || !selectedDrink.available) return;
    const quantity = Number(quantitySelect.value);
    const variant = selectedDrink.id === "warme-chocolademelk" ? creamSelect.value : "";
    cafeCart.add(selectedDrink, quantity, menuConfig.cartLabel, { variantKey: variant ? "cream" : "", variant });
    orderDialog.close();
});

creamSelect.addEventListener("change", updateOrderDialog);
orderDialog.addEventListener("close", () => window.scrollTo(0, orderScrollY));
window.addEventListener("storage", (event) => {
    if (event.key !== availabilityKey) return;
    drinks.forEach((drink) => { drink.available = drink.id === "warme-chocolademelk" || drink.available; });
    applyAvailabilityOverrides();
    renderDrinks();
});
window.addEventListener("menuavailabilitychange", () => {
    drinks.forEach((drink) => {
        const defaults = drink.id === "fruitsap-sinaas" ? false : true;
        drink.available = defaults;
    });
    applyAvailabilityOverrides();
    renderDrinks();
});

document.querySelectorAll('[data-count]').forEach((count) => {
    const category = count.dataset.count;
    if (category !== "all") {
        count.textContent = drinks.filter((drink) => drink.category === category).length;
    } else {
        count.textContent = drinks.length;
    }
});

window.addEventListener("languagechange", () => {
    renderDrinks();
    if (orderDialog.open) updateOrderDialog();
});
applyAvailabilityOverrides();
renderDrinks();
