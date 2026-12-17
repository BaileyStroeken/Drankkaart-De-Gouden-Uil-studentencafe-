(() => {
    const events = [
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
        }
    ];

    const eventList = document.querySelector("#event-list");
    const galleryDialog = document.querySelector("#gallery-dialog");
    const galleryDialogImage = document.querySelector("#gallery-dialog-image");
    const i18n = window.cafeI18n;

    function formatDate(date) {
        return new Intl.DateTimeFormat(i18n.locale(), {
            weekday: "long",
            day: "numeric",
            month: "long",
            timeZone: "Europe/Brussels"
        }).format(date);
    }

    function formatTime(date) {
        return new Intl.DateTimeFormat(i18n.locale(), {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
            timeZone: "Europe/Brussels"
        }).format(date);
    }

    function formatIcsDate(date) {
        return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    }

    function escapeIcsText(value) {
        return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    }

    function createCalendarFile(event) {
        const title = i18n.t(event.titleKey);
        const description = i18n.t(event.descriptionKey);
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

    function renderEvents() {
        eventList.replaceChildren();
        events.forEach((event) => {
            const article = document.createElement("article");
            article.className = "event-item";

            const date = document.createElement("div");
            date.className = "event-date";
            date.textContent = formatDate(event.start);

            const content = document.createElement("div");
            content.className = "event-content";

            const title = document.createElement("h3");
            title.textContent = i18n.t(event.titleKey);

            const description = document.createElement("p");
            description.textContent = i18n.t(event.descriptionKey);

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
            eventList.append(article);
        });
    }

    document.querySelectorAll("[data-gallery-image]").forEach((button) => {
        button.addEventListener("click", () => {
            galleryDialogImage.src = button.dataset.galleryImage;
            galleryDialogImage.alt = button.dataset.galleryAlt;
            galleryDialog.showModal();
        });
    });

    galleryDialog.addEventListener("click", (event) => {
        if (event.target === galleryDialog) galleryDialog.close();
    });
    galleryDialog.addEventListener("close", () => {
        galleryDialogImage.removeAttribute("src");
    });

    window.addEventListener("languagechange", renderEvents);
    renderEvents();
})();
