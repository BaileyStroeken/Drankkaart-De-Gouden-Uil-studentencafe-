(() => {
    const fixedEvents = [
        {
            id: "campusquiz-2027-01-15",
            titleKey: "events.quizTitle",
            descriptionKey: "events.quizDescription",
            start: new Date("2027-01-15T18:30:00+01:00"),
            end: new Date("2027-01-15T20:30:00+01:00")
        },
        {
            id: "spelletjesavond-2027-01-29",
            titleKey: "events.gamesTitle",
            descriptionKey: "events.gamesDescription",
            start: new Date("2027-01-29T18:00:00+01:00"),
            end: new Date("2027-01-29T21:00:00+01:00")
        },
        {
            id: "livemuziek-2027-02-12",
            titleKey: "events.musicTitle",
            descriptionKey: "events.musicDescription",
            start: new Date("2027-02-12T19:00:00+01:00"),
            end: new Date("2027-02-12T21:30:00+01:00")
        },
        {
            id: "openpodium-2027-02-26",
            titleKey: "events.openMicTitle",
            descriptionKey: "events.openMicDescription",
            start: new Date("2027-02-26T18:30:00+01:00"),
            end: new Date("2027-02-26T21:00:00+01:00")
        },
        {
            id: "koffieproeverij-2027-03-05",
            titleKey: "events.coffeeTitle",
            descriptionKey: "events.coffeeDescription",
            start: new Date("2027-03-05T17:30:00+01:00"),
            end: new Date("2027-03-05T19:00:00+01:00")
        },
        {
            id: "karaoke-2027-03-19",
            titleKey: "events.karaokeTitle",
            descriptionKey: "events.karaokeDescription",
            start: new Date("2027-03-19T19:00:00+01:00"),
            end: new Date("2027-03-19T22:00:00+01:00")
        },
        {
            id: "bordspellen-toernooi-2027-04-02",
            titleKey: "events.gamesTournamentTitle",
            descriptionKey: "events.gamesTournamentDescription",
            start: new Date("2027-04-02T18:00:00+02:00"),
            end: new Date("2027-04-02T20:30:00+02:00")
        }
    ];
    const activityTemplates = [
        ["campus-bingo", "Campus-bingo", "Campus bingo", "Speel mee met een ontspannen bingoronde en maak kans op een kleine verrassing.", "Join a relaxed round of bingo and win a little surprise."],
        ["pubquiz", "Pubquiz", "Pub quiz", "Test je kennis in een team tijdens een gezellige quizavond.", "Test your knowledge with a team at a friendly quiz night."],
        ["board-games", "Bordspellenavond", "Board game night", "Schuif aan voor bordspellen, kaartspellen en een ontspannen avond.", "Join us for board games, card games and a relaxed evening."],
        ["open-mic", "Open podium", "Open mic", "Muziek, woordkunst of comedy: kom kijken of laat zelf je talent zien.", "Music, spoken word or comedy: come watch or share your talent."],
        ["coffee-tasting", "Koffieproeverij", "Coffee tasting", "Proef verschillende koffies en ontdek nieuwe smaken.", "Taste different coffees and discover new flavours."],
        ["karaoke", "Karaoke", "Karaoke", "Kies een favoriet nummer, pak de microfoon en zing mee.", "Pick a favourite song, grab the microphone and sing along."],
        ["live-music", "Live muziek", "Live music", "Geniet van livemuziek en een warme cafésfeer. Iedereen is welkom.", "Enjoy live music and a welcoming café atmosphere. Everyone is welcome."],
        ["movie-night", "Filmavond", "Movie night", "Kom samen kijken naar een gezellige filmavond op de campus.", "Join us for a relaxed movie night on campus."],
        ["trivia", "Muziekquiz", "Music quiz", "Herken bekende nummers en speel mee met vrienden.", "Recognise familiar songs and play along with friends."],
        ["chess", "Schaakavond", "Chess night", "Daag iemand uit voor een potje schaken of leer de basis.", "Challenge someone to chess or learn the basics."],
        ["crafts", "Creatieve avond", "Creative evening", "Ontspan en maak iets creatiefs met materialen die klaarliggen.", "Unwind and make something creative with the materials provided."],
        ["theme-night", "Thema-avond", "Theme night", "Een gezellige avond met een wisselend thema en muziek.", "A friendly evening with a changing theme and music."]
    ];

    function createPlannedEvents() {
        const now = new Date();
        let date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 18);
        const limit = new Date(now.getFullYear(), now.getMonth() + 6, now.getDate());
        const events = [];
        let index = 0;
        while (date < limit) {
            const template = activityTemplates[index % activityTemplates.length];
            const start = new Date(date);
            start.setHours([18, 18, 17, 19, 17, 19][index % 6], [0, 30, 30, 0, 0, 0][index % 6], 0, 0);
            const end = new Date(start.getTime() + (index % 3 === 0 ? 150 : 120) * 60000);
            const key = dateKey(start, "Europe/Brussels");
            events.push({
                id: `agenda-${template[0]}-${key}`,
                title: template[1],
                titleEn: template[2],
                description: template[3],
                descriptionEn: template[4],
                start,
                end
            });
            date = new Date(date);
            date.setDate(date.getDate() + 4);
            index += 1;
        }
        return events;
    }

    const eventList = document.querySelector("#upcoming-list");
    const calendarGrid = document.querySelector("#calendar-grid");
    const calendarMonth = document.querySelector("#calendar-month");
    const requestList = document.querySelector("#event-request-list");
    const requestForm = document.querySelector("#event-request-form");
    const requestDate = document.querySelector("#request-date");
    const galleryDialog = document.querySelector("#gallery-dialog");
    const galleryDialogImage = document.querySelector("#gallery-dialog-image");
    const eventDetailsDialog = document.querySelector("#event-details-dialog");
    const toast = document.querySelector("#toast");
    const i18n = window.cafeI18n;
    const requestsKey = "studentencafe-event-requests";
    let toastTimer;
    let displayedMonth = new Date();
    let selectedDateKey = dateKey(new Date());
    let selectedWeekStart = weekStart(selectedDateKey);

    function setDisplayedMonthToToday() {
        const parts = formatParts(new Date());
        displayedMonth = new Date(Number(parts.year), Number(parts.month) - 1, 1);
    }

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3000);
    }

    function getTimeZone() {
        try {
            const settings = JSON.parse(window.localStorage.getItem("studentencafe-settings") || "{}");
            return settings.timezone || "Europe/Brussels";
        } catch (error) {
            console.error("De tijdzone kon niet worden gelezen.", error);
            return "Europe/Brussels";
        }
    }

    function formatParts(date, timeZone = getTimeZone()) {
        const parts = new Intl.DateTimeFormat("en", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
            timeZone
        }).formatToParts(date);
        return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    }

    function dateKey(date, timeZone = getTimeZone()) {
        const parts = formatParts(date, timeZone);
        return `${parts.year}-${parts.month}-${parts.day}`;
    }

    function formatDate(date) {
        return new Intl.DateTimeFormat(i18n.locale(), {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: getTimeZone()
        }).format(date);
    }

    function formatTime(date) {
        return new Intl.DateTimeFormat(i18n.locale(), {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
            timeZone: getTimeZone()
        }).format(date);
    }

    function eventTitle(event) {
        return event.titleKey ? i18n.t(event.titleKey) : i18n.language() === "en" ? event.titleEn || event.title : event.title;
    }

    function eventDescription(event) {
        return event.descriptionKey ? i18n.t(event.descriptionKey) : i18n.language() === "en" ? event.descriptionEn || event.description : event.description;
    }

    function shiftDateKey(key, amount) {
        const date = new Date(`${key}T12:00:00Z`);
        date.setUTCDate(date.getUTCDate() + amount);
        return date.toISOString().slice(0, 10);
    }

    function weekStart(key) {
        const date = new Date(`${key}T12:00:00Z`);
        return shiftDateKey(key, -((date.getUTCDay() + 6) % 7));
    }

    function showEventDetails(event) {
        document.querySelector("#event-details-title").textContent = eventTitle(event);
        document.querySelector("#event-details-date").textContent = `${i18n.t("events.detailsDate")}: ${formatDate(event.start)}`;
        document.querySelector("#event-details-time").textContent = `${i18n.t("events.detailsTime")}: ${formatTime(event.start)}–${formatTime(event.end)}`;
        document.querySelector("#event-details-description").textContent = eventDescription(event);
        document.querySelector("#event-details-location").textContent = i18n.t("events.location");
        eventDetailsDialog.showModal();
    }

    function localDateTime(dateValue, timeValue, timeZone = "Europe/Brussels") {
        const [year, month, day] = dateValue.split("-").map(Number);
        const [hour, minute] = timeValue.split(":").map(Number);
        const target = Date.UTC(year, month - 1, day, hour, minute);
        let timestamp = target;
        for (let attempt = 0; attempt < 3; attempt += 1) {
            const parts = formatParts(new Date(timestamp), timeZone);
            const represented = Date.UTC(
                Number(parts.year),
                Number(parts.month) - 1,
                Number(parts.day),
                Number(parts.hour),
                Number(parts.minute)
            );
            timestamp += target - represented;
        }
        return new Date(timestamp);
    }

    function formatIcsDate(date) {
        return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    }

    function escapeIcsText(value) {
        return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    }

    function createCalendarFile(event) {
        const title = eventTitle(event);
        const description = eventDescription(event);
        const calendarLines = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//Studentencafe//Campus Events//NL",
            "CALSCALE:GREGORIAN",
            "BEGIN:VEVENT",
            `UID:${event.id}@studentencafe.local`,
            `DTSTAMP:${formatIcsDate(new Date())}`,
            `DTSTART:${formatIcsDate(event.start)}`,
            `DTEND:${formatIcsDate(event.end)}`,
            `SUMMARY:${escapeIcsText(title)}`,
            `DESCRIPTION:${escapeIcsText(description)}`,
            `LOCATION:${escapeIcsText(i18n.t("events.location"))}`,
            "END:VEVENT",
            "END:VCALENDAR"
        ];
        const file = new Blob([`${calendarLines.join("\r\n")}\r\n`], {
            type: "text/calendar;charset=utf-8"
        });
        const url = URL.createObjectURL(file);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${event.id}.ics`;
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function createId() {
        return `event-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    }

    function isValidTime(value) {
        if (!/^\d{2}:\d{2}$/.test(value || "")) return false;
        const [hour, minute] = value.split(":").map(Number);
        return hour < 24 && minute < 60;
    }

    function readRequests() {
        try {
            const value = window.localStorage.getItem(requestsKey);
            if (!value) return [];
            const requests = JSON.parse(value);
            if (!Array.isArray(requests) || requests.some((request) => (
                !request
                || typeof request.name !== "string"
                || typeof request.email !== "string"
                || typeof request.title !== "string"
                || typeof request.date !== "string"
                || Number.isNaN(Date.parse(`${request.date}T12:00:00`))
                || typeof request.description !== "string"
            ))) {
                throw new Error("De opgeslagen evenementvoorstellen hebben een ongeldig formaat.");
            }
            const normalized = requests.map((request) => ({
                id: typeof request.id === "string" ? request.id : createId(),
                name: request.name,
                email: request.email,
                title: request.title,
                date: request.date,
                startTime: isValidTime(request.startTime) ? request.startTime : "18:00",
                endTime: isValidTime(request.endTime) ? request.endTime : "20:00",
                description: request.description,
                status: ["pending", "approved", "rejected"].includes(request.status) ? request.status : "pending",
                rejectionReason: typeof request.rejectionReason === "string" ? request.rejectionReason : ""
            }));
            if (normalized.some((request, index) => (
                request.id !== requests[index].id
                || request.startTime !== requests[index].startTime
                || request.endTime !== requests[index].endTime
                || request.status !== requests[index].status
                || request.rejectionReason !== requests[index].rejectionReason
            ))) {
                window.localStorage.setItem(requestsKey, JSON.stringify(normalized));
            }
            return normalized;
        } catch (error) {
            console.error("De evenementvoorstellen konden niet worden gelezen.", error);
            showToast(i18n.t("events.requestStorageError"));
            return null;
        }
    }

    function saveRequests(requests) {
        try {
            window.localStorage.setItem(requestsKey, JSON.stringify(requests));
        } catch (error) {
            console.error("De evenementvoorstellen konden niet worden bewaard.", error);
            showToast(i18n.t("events.requestStorageError"));
            return false;
        }
        window.dispatchEvent(new CustomEvent("eventrequestschange"));
        renderAll();
        return true;
    }

    function updateRequest(id, status, rejectionReason = "") {
        if (!["pending", "approved", "rejected"].includes(status)) return false;
        if (status === "rejected" && !rejectionReason.trim()) return false;
        const requests = readRequests();
        if (!requests) return false;
        const index = requests.findIndex((request) => request.id === id);
        if (index < 0) return false;
        requests[index] = {
            ...requests[index],
            status,
            rejectionReason: status === "rejected" ? rejectionReason.trim() : ""
        };
        return saveRequests(requests);
    }

    function deleteRequest(id) {
        const requests = readRequests();
        if (!requests) return false;
        const remaining = requests.filter((request) => request.id !== id);
        if (remaining.length === requests.length) return false;
        return saveRequests(remaining);
    }

    function getEvents() {
        const requests = readRequests();
        if (!requests) return [...fixedEvents, ...createPlannedEvents()].sort((a, b) => a.start - b.start);
        const approved = requests
            .filter((request) => request.status === "approved")
            .map((request) => ({
                ...request,
                start: localDateTime(request.date, request.startTime),
                end: localDateTime(request.date, request.endTime),
                title: request.title,
                description: request.description
            }));
        return [...fixedEvents, ...createPlannedEvents(), ...approved].sort((a, b) => a.start - b.start);
    }

    function renderCalendar(events) {
        const year = displayedMonth.getFullYear();
        const month = displayedMonth.getMonth();
        const monthStart = new Date(Date.UTC(year, month, 15, 12));
        const startOffset = (new Date(Date.UTC(year, month, 1, 12)).getUTCDay() + 6) % 7;
        const todayKey = dateKey(new Date());
        const eventCounts = new Map();
        events.forEach((event) => {
            const key = dateKey(event.start);
            eventCounts.set(key, (eventCounts.get(key) || 0) + 1);
        });

        calendarMonth.textContent = new Intl.DateTimeFormat(i18n.locale(), {
            month: "long",
            year: "numeric"
        }).format(monthStart);
        const weekdays = document.querySelector("#calendar-weekdays");
        weekdays.replaceChildren();
        for (let index = 0; index < 7; index += 1) {
            const label = document.createElement("span");
            const date = new Date(Date.UTC(2024, 0, index + 1, 12));
            label.textContent = new Intl.DateTimeFormat(i18n.locale(), {
                weekday: "short",
                timeZone: "UTC"
            }).format(date);
            weekdays.append(label);
        }

        calendarGrid.replaceChildren();
        for (let index = 0; index < 42; index += 1) {
            const day = new Date(Date.UTC(year, month, index - startOffset + 1, 12));
            const parts = formatParts(day, "UTC");
            const key = `${parts.year}-${parts.month}-${parts.day}`;
            const shownDay = localDateTime(key, "12:00", getTimeZone());
            const button = document.createElement("button");
            button.type = "button";
            button.className = "calendar-day";
            button.dataset.dateKey = key;
            const count = eventCounts.get(key) || 0;
            if (Number(parts.month) - 1 !== month) button.classList.add("is-outside-month");
            if (key === todayKey) button.classList.add("is-today");
            if (key === selectedDateKey) button.classList.add("is-selected");
            if (count) button.classList.add("has-event");
            button.setAttribute("aria-label", count
                ? `${formatDate(shownDay)} · ${i18n.t(count === 1 ? "events.calendarEventOne" : "events.calendarEventCount", { count })}`
                : formatDate(shownDay));
            const number = document.createElement("span");
            number.textContent = parts.day;
            button.append(number);
            if (count) {
                const marker = document.createElement("span");
                marker.className = "calendar-event-marker";
                marker.textContent = String(count);
                marker.setAttribute("aria-hidden", "true");
                button.append(marker);
            }
            calendarGrid.append(button);
        }
    }

    function renderSelectedDay(events) {
        const heading = document.querySelector("#selected-day-title");
        const list = document.querySelector("#selected-day-list");
        heading.textContent = formatDate(localDateTime(selectedDateKey, "12:00", getTimeZone()));
        const dayEvents = events.filter((event) => dateKey(event.start) === selectedDateKey);
        list.replaceChildren();
        if (dayEvents.length === 0) {
            const empty = document.createElement("p");
            empty.className = "events-empty";
            empty.textContent = i18n.t("events.noDayEvents");
            list.append(empty);
            return;
        }
        dayEvents.forEach((event) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "selected-day-event";
            button.textContent = `${formatTime(event.start)} · ${eventTitle(event)}`;
            button.addEventListener("click", () => showEventDetails(event));
            list.append(button);
        });
    }

    function renderWeek(events) {
        const list = document.querySelector("#week-event-list");
        const heading = document.querySelector("#week-range");
        const weekEnd = shiftDateKey(selectedWeekStart, 6);
        const startDate = localDateTime(selectedWeekStart, "12:00", getTimeZone());
        const endDate = localDateTime(weekEnd, "12:00", getTimeZone());
        const formatRangeDate = (date, includeYear) => new Intl.DateTimeFormat(i18n.locale(), {
            day: "numeric",
            month: "short",
            ...(includeYear ? { year: "numeric" } : {}),
            timeZone: getTimeZone()
        }).format(date);
        heading.textContent = `${formatRangeDate(startDate, false)} – ${formatRangeDate(endDate, true)}`;
        list.replaceChildren();
        const weekEvents = events.filter((event) => {
            const key = dateKey(event.start);
            return key >= selectedWeekStart && key <= weekEnd;
        });
        if (weekEvents.length === 0) {
            const empty = document.createElement("p");
            empty.className = "events-empty";
            empty.textContent = i18n.t("events.noWeekEvents");
            list.append(empty);
            return;
        }
        weekEvents.forEach((event) => {
            const article = document.createElement("article");
            article.className = "week-event";
            const date = document.createElement("p");
            date.className = "event-meta";
            date.textContent = `${formatDate(event.start)} · ${formatTime(event.start)}–${formatTime(event.end)}`;
            const title = document.createElement("button");
            title.type = "button";
            title.className = "event-title-button";
            title.textContent = eventTitle(event);
            title.addEventListener("click", () => showEventDetails(event));
            const action = document.createElement("button");
            action.type = "button";
            action.className = "event-calendar-button";
            action.textContent = i18n.t("events.addToCalendar");
            action.addEventListener("click", () => createCalendarFile(event));
            article.append(date, title, action);
            list.append(article);
        });
    }

    function renderUpcoming(events) {
        const now = new Date();
        const upcoming = events.filter((event) => event.end >= now).sort((a, b) => a.start - b.start).slice(0, 8);
        eventList.replaceChildren();
        document.querySelector("#events-empty").hidden = upcoming.length > 0;
        upcoming.forEach((event) => {
            const article = document.createElement("article");
            article.className = "event-item";
            const date = document.createElement("div");
            date.className = "event-date";
            date.textContent = formatDate(event.start);
            const content = document.createElement("div");
            content.className = "event-content";
            const title = document.createElement("h4");
            const detailsButton = document.createElement("button");
            detailsButton.type = "button";
            detailsButton.className = "event-title-button";
            detailsButton.textContent = eventTitle(event);
            detailsButton.addEventListener("click", () => showEventDetails(event));
            title.append(detailsButton);
            const description = document.createElement("p");
            description.textContent = eventDescription(event);
            const meta = document.createElement("p");
            meta.className = "event-meta";
            meta.textContent = `${formatTime(event.start)}–${formatTime(event.end)} · ${i18n.t("events.location")}`;
            const action = document.createElement("button");
            action.className = "event-calendar-button";
            action.type = "button";
            action.textContent = i18n.t("events.addToCalendar");
            action.addEventListener("click", () => createCalendarFile(event));
            content.append(title, description, meta);
            article.append(date, content, action);
            article.addEventListener("dblclick", (interaction) => {
                if (!interaction.target.closest("button")) showEventDetails(event);
            });
            eventList.append(article);
        });
    }

    function renderSavedRequests() {
        requestList.replaceChildren();
        const requests = readRequests();
        if (!requests) return;
        requests.forEach((request) => {
            const article = document.createElement("article");
            article.className = "event-request-item";
            const title = document.createElement("h4");
            title.textContent = request.title;
            const date = document.createElement("p");
            date.textContent = `${formatDate(localDateTime(request.date, request.startTime))} · ${request.startTime} · ${i18n.t(`admin.${request.status}`)}`;
            const description = document.createElement("p");
            description.textContent = request.description;
            article.append(title, date, description);
            requestList.append(article);
        });
    }

    function renderAll() {
        const events = getEvents();
        renderCalendar(events);
        renderSelectedDay(events);
        renderWeek(events);
        renderUpcoming(events);
        renderSavedRequests();
    }

    function saveEventRequest(event) {
        event.preventDefault();
        const formData = new FormData(requestForm);
        const request = {
            id: createId(),
            name: String(formData.get("name")).trim(),
            email: String(formData.get("email")).trim().toLocaleLowerCase(),
            title: String(formData.get("title")).trim(),
            date: String(formData.get("date")),
            startTime: String(formData.get("startTime")),
            endTime: String(formData.get("endTime")),
            description: String(formData.get("description")).trim(),
            status: "pending"
        };
        if (
            Object.values(request).some((value) => !value)
            || !isValidTime(request.startTime)
            || !isValidTime(request.endTime)
            || request.endTime <= request.startTime
        ) {
            showToast(i18n.t("events.requestInvalid"));
            return;
        }
        const requests = readRequests();
        if (!requests || !saveRequests([...requests, request])) return;
        requestForm.reset();
        requestForm.querySelector('[name="startTime"]').value = "18:00";
        requestForm.querySelector('[name="endTime"]').value = "20:00";
        showToast(i18n.t("events.requestSaved"));
    }

    document.querySelectorAll("[data-view-tab]").forEach((button) => {
        button.addEventListener("click", () => {
            const selectedView = button.dataset.viewTab;
            document.querySelectorAll("[data-view-panel]").forEach((panel) => {
                panel.hidden = panel.dataset.viewPanel !== selectedView;
            });
            document.querySelectorAll(".site-nav [data-view-tab]").forEach((tab) => {
                const active = tab.dataset.viewTab === selectedView;
                tab.classList.toggle("active", active);
                tab.setAttribute("aria-pressed", String(active));
            });
            if (button.closest(".site-nav")) window.scrollTo({ top: 0, behavior: "smooth" });
        });
    });

    calendarGrid.addEventListener("click", (event) => {
        const button = event.target.closest("[data-date-key]");
        if (!button) return;
        selectedDateKey = button.dataset.dateKey;
        selectedWeekStart = weekStart(selectedDateKey);
        const [year, month] = selectedDateKey.split("-").map(Number);
        displayedMonth = new Date(year, month - 1, 1);
        renderAll();
    });

    document.querySelector("#calendar-previous").addEventListener("click", () => {
        displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() - 1, 1);
        renderAll();
    });
    document.querySelector("#calendar-next").addEventListener("click", () => {
        displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + 1, 1);
        renderAll();
    });
    document.querySelector("#week-previous").addEventListener("click", () => {
        selectedWeekStart = shiftDateKey(selectedWeekStart, -7);
        selectedDateKey = selectedWeekStart;
        const [year, month] = selectedWeekStart.split("-").map(Number);
        displayedMonth = new Date(year, month - 1, 1);
        renderAll();
    });
    document.querySelector("#week-next").addEventListener("click", () => {
        selectedWeekStart = shiftDateKey(selectedWeekStart, 7);
        selectedDateKey = selectedWeekStart;
        const [year, month] = selectedWeekStart.split("-").map(Number);
        displayedMonth = new Date(year, month - 1, 1);
        renderAll();
    });

    requestDate.min = dateKey(new Date(), "Europe/Brussels");
    requestForm.addEventListener("submit", saveEventRequest);
    setDisplayedMonthToToday();

    document.querySelectorAll("[data-gallery-image]").forEach((button) => {
        button.addEventListener("click", () => {
            galleryDialogImage.src = button.dataset.galleryImage;
            galleryDialogImage.alt = button.dataset.galleryAlt;
            galleryDialog.showModal();
        });
        if (window.location.hash === "#agenda") {
            document.querySelectorAll("[data-view-panel]").forEach((panel) => {
                panel.hidden = panel.dataset.viewPanel !== "agenda";
            });
            document.querySelectorAll(".site-nav [data-view-tab]").forEach((tab) => {
                const active = tab.dataset.viewTab === "agenda";
                tab.classList.toggle("active", active);
                tab.setAttribute("aria-pressed", String(active));
            });
        }
    });
    galleryDialog.addEventListener("click", (event) => {
        if (event.target === galleryDialog) galleryDialog.close();
    });
    eventDetailsDialog.addEventListener("click", (event) => {
        if (event.target === eventDetailsDialog) eventDetailsDialog.close();
    });
    galleryDialog.addEventListener("close", () => galleryDialogImage.removeAttribute("src"));
    window.addEventListener("languagechange", renderAll);
    window.addEventListener("settingschange", () => {
        setDisplayedMonthToToday();
        selectedDateKey = dateKey(new Date());
        selectedWeekStart = weekStart(selectedDateKey);
        renderAll();
    });
    window.addEventListener("eventrequestschange", renderAll);

    window.cafeEvents = Object.freeze({
        getRequests: readRequests,
        approve: (id) => updateRequest(id, "approved"),
        reject: (id, reason) => updateRequest(id, "rejected", reason),
        remove: deleteRequest
    });

    renderAll();
})();
