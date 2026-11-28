function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) {
        element.className = className;
    }
    if (text !== undefined) {
        element.textContent = text;
    }
    return element;
}

function renderEvent(event) {
    const card = createElement("article", "event-card");
    const imageContainer = createElement("div", "event-image");
    const image = createElement("img");
    image.src = event.image;
    image.alt = event.imageAlt;
    const category = createElement("span", "event-category", event.category);
    imageContainer.append(image, category);

    const content = createElement("div", "event-card-content");
    const details = createElement("div");
    details.append(
        createElement("h3", "", event.title),
        createElement("p", "event-meta", event.date),
        createElement("p", "event-location", event.location)
    );

    const footer = createElement("div", "event-card-footer");
    const price = createElement("div");
    price.append(
        createElement("span", "event-price-label", event.priceLabel),
        createElement("strong", "", `${event.price} `)
    );
    price.querySelector("strong").append(createElement("small", "", "onwards"));

    const link = createElement("a", "", "View Details");
    link.href = "../event-page/index.html";
    footer.append(price, link);
    content.append(details, footer);
    card.append(imageContainer, content);
    return card;
}

function renderCity(city) {
    const card = createElement("a", "city-card");
    card.href = "../event-page/index.html";

    const image = createElement("img");
    image.src = city.image;
    image.alt = city.imageAlt;

    const overlay = createElement("div", "city-overlay");
    const content = createElement("div", "city-card-content");
    content.append(
        createElement("h3", "", city.name),
        createElement("p", "", city.description)
    );

    card.append(image, overlay, content);
    return card;
}

function initializeCarousel(track) {
    const section = track.closest("section");
    const controls = section.querySelector(".carousel-controls");
    const previousButton = section.querySelector("[data-carousel-prev]");
    const nextButton = section.querySelector("[data-carousel-next]");

    function updateControls() {
        const hasOverflow = track.scrollWidth > track.clientWidth + 1;
        controls.hidden = !hasOverflow;

        if (!hasOverflow) {
            previousButton.disabled = true;
            nextButton.disabled = true;
            return;
        }

        previousButton.disabled = track.scrollLeft <= 1;
        nextButton.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    }

    function scrollByCard(direction) {
        const firstCard = track.firstElementChild;
        if (!firstCard) {
            return;
        }

        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        const distance = firstCard.getBoundingClientRect().width + gap;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        track.scrollBy({
            left: direction * distance,
            behavior: reducedMotion ? "auto" : "smooth"
        });
    }

    previousButton.addEventListener("click", () => scrollByCard(-1));
    nextButton.addEventListener("click", () => scrollByCard(1));
    track.addEventListener("scroll", () => requestAnimationFrame(updateControls), { passive: true });
    window.addEventListener("resize", updateControls);
    updateControls();
}

function initializeProfileMenu() {
    const menu = document.querySelector(".profile-menu");
    const button = document.querySelector("#profile-button");
    const card = document.querySelector("#profile-card");

    function setOpen(isOpen) {
        button.setAttribute("aria-expanded", String(isOpen));
        card.hidden = !isOpen;
    }

    button.addEventListener("click", () => {
        setOpen(button.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("click", (event) => {
        if (!menu.contains(event.target)) {
            setOpen(false);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
            setOpen(false);
            button.focus();
        }
    });
}

async function loadHomepageContent() {
    const tracks = [...document.querySelectorAll("[data-carousel]")];

    try {
        const response = await fetch("data/homepage.json");
        if (!response.ok) {
            throw new Error(`Homepage data request failed with status ${response.status}`);
        }

        const data = await response.json();
        if (!Array.isArray(data.events) || !Array.isArray(data.cities)) {
            throw new Error("Homepage data must include event and city lists");
        }

        const eventsTrack = document.querySelector("#featured-events-track");
        const citiesTrack = document.querySelector("#cities-track");
        eventsTrack.replaceChildren(...data.events.map(renderEvent));
        citiesTrack.replaceChildren(...data.cities.map(renderCity));

        for (const track of tracks) {
            track.setAttribute("aria-busy", "false");
            initializeCarousel(track);
        }
    } catch (error) {
        console.error("Could not load homepage carousel data.", error);
        for (const track of tracks) {
            track.setAttribute("aria-busy", "false");
            const status = track.closest("section").querySelector("[data-carousel-status]");
            status.textContent = "Could not load this section. Please try again later.";
            status.hidden = false;
        }
    }
}

initializeProfileMenu();
loadHomepageContent();
