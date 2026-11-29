/* =====================================================
   TicketBooking.js
   Works with TicketBooking.html + TicketBooking.css
   Demo ticket selection, attendee validation, and confirmation flow.
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    /* =========================
       SETTINGS
    ========================= */

    const FEE_PERCENT = 5;            // platform & booking fee (5% of subtotal)

    // Promo codes: type "percent" or "flat"
    const PROMO_CODES = {
        FEST2026:  { type: "flat",    value: 100 },
        STUDENT10: { type: "percent", value: 10 },
        SUNBURN200: { type: "flat",   value: 200 }
    };


    /* =========================
       ELEMENTS
    ========================= */

    const tickets = document.querySelectorAll(".ticket");

    // Summary
    const passesBadge   = document.querySelector(".summary-heading span");
    const summaryValues = document.querySelectorAll(".summary-row strong");
    // order: 0 Event, 1 Ticket Tier, 2 Quantity, 3 Subtotal, 4 Fee
    const tierEl     = summaryValues[1];
    const quantityEl = summaryValues[2];
    const subtotalEl = summaryValues[3];
    const feeEl      = summaryValues[4];
    const totalEl    = document.querySelector(".total strong");

    // Promo
    const promoInput  = document.querySelector(".promo-input input");
    const promoButton = document.querySelector(".promo-input button");
    const promoStatus = document.querySelector(".promo-title span");

    // Attendee
    const nameInput   = document.querySelector('.attendee input[type="text"]');
    const emailInput  = document.querySelector('.attendee input[type="email"]');
    const phoneInput  = document.querySelector('.attendee input[type="tel"]');
    const submitBtn   = document.querySelector(".two-inputs .button button");

    const confirmBtn  = document.querySelector(".confirm");
    const profileButton = document.querySelector("#profile-button");
    const profileCard = document.querySelector("#profile-card");

    // State
    let appliedPromo = null;          // { code, ...rule }
    let attendeeSaved = false;

    profileButton.addEventListener("click", function () {
        const isOpen = profileButton.getAttribute("aria-expanded") === "true";
        profileButton.setAttribute("aria-expanded", String(!isOpen));
        profileCard.hidden = isOpen;
    });

    document.addEventListener("click", function (event) {
        if (!profileCard.contains(event.target) && !profileButton.contains(event.target)) {
            profileButton.setAttribute("aria-expanded", "false");
            profileCard.hidden = true;
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && profileButton.getAttribute("aria-expanded") === "true") {
            profileButton.setAttribute("aria-expanded", "false");
            profileCard.hidden = true;
            profileButton.focus();
        }
    });


    /* =========================
       HELPERS
    ========================= */

    function formatINR(amount) {
        return "₹" + amount.toLocaleString("en-IN");
    }

    // Read info out of a ticket card
    function getTicketData(ticket) {
        const radio  = ticket.querySelector('input[type="radio"]');
        const select = ticket.querySelector("select");
        const name   = radio.value;
        const priceText = ticket.querySelector(".ticket-price strong").textContent;
        const price  = parseInt(priceText.replace(/[^\d]/g, ""), 10);

        return {
            radio: radio,
            select: select,
            name: name,
            price: price,
            qty: parseInt(select.value, 10) || 0
        };
    }

    function getSelected() {
        for (const ticket of tickets) {
            const data = getTicketData(ticket);
            if (data.radio.checked) return data;
        }
        return null;
    }


    /* =========================
       TOAST MESSAGE
       showToast("text", "success" | "error" | "info")
    ========================= */

    function showToast(message, type) {
        type = type || "info";

        // create the container only once
        let box = document.getElementById("toast-box");
        if (!box) {
            box = document.createElement("div");
            box.id = "toast-box";
            box.style.cssText =
                "position:fixed;top:20px;right:20px;z-index:1000;" +
                "display:flex;flex-direction:column;gap:10px;";
            document.body.appendChild(box);
        }

        const colors = { success: "#16a34a", error: "#d62828", info: "#ff7117" };
        const icons  = { success: "✅", error: "❌", info: "ℹ️" };

        const toast = document.createElement("div");
        toast.textContent = icons[type] + "  " + message;
        toast.style.cssText =
            "background:white;color:#0f172a;padding:14px 18px;border-radius:10px;" +
            "border-left:6px solid " + colors[type] + ";font-size:14px;" +
            "box-shadow:0 4px 14px rgba(0,0,0,0.15);max-width:300px;" +
            "opacity:0;transform:translateX(30px);transition:all 0.3s ease;";

        box.appendChild(toast);

        // slide in
        setTimeout(function () {
            toast.style.opacity = "1";
            toast.style.transform = "translateX(0)";
        }, 10);

        // slide out and remove after 3 seconds
        setTimeout(function () {
            toast.style.opacity = "0";
            toast.style.transform = "translateX(30px)";
            setTimeout(function () { toast.remove(); }, 300);
        }, 3000);
    }


    /* =========================
       PRICE CALCULATION
    ========================= */

    function calculate() {
        const selected = getSelected();

        if (!selected || selected.qty === 0) {
            return { selected: selected, qty: 0, subtotal: 0, fee: 0, discount: 0, total: 0 };
        }

        const subtotal = selected.price * selected.qty;
        const fee = Math.round(subtotal * FEE_PERCENT / 100);

        let discount = 0;
        if (appliedPromo) {
            discount = appliedPromo.type === "percent"
                ? Math.round(subtotal * appliedPromo.value / 100)
                : Math.min(appliedPromo.value, subtotal);
        }

        return {
            selected: selected,
            qty: selected.qty,
            subtotal: subtotal,
            fee: fee,
            discount: discount,
            total: subtotal + fee - discount
        };
    }

    function updateSummary() {
        const c = calculate();

        if (c.qty === 0) {
            passesBadge.textContent = "0 Passes";
            tierEl.textContent      = "Not selected";
            quantityEl.textContent  = "—";
        } else {
            passesBadge.textContent = c.qty + (c.qty === 1 ? " Pass" : " Passes");
            tierEl.textContent      = c.selected.name;
            quantityEl.textContent  = c.qty + " × " + formatINR(c.selected.price);
        }

        subtotalEl.textContent = formatINR(c.subtotal);
        feeEl.textContent      = formatINR(c.fee);
        totalEl.textContent    = formatINR(c.total);

        if (appliedPromo) {
            promoStatus.textContent = "Applied (-" + formatINR(c.discount) + ")";
        }
    }


    /* =========================
       TICKET SELECTION
    ========================= */

    tickets.forEach(function (ticket) {
        const radio  = ticket.querySelector('input[type="radio"]');
        const select = ticket.querySelector("select");

        // Choosing a pass: reset the others, default quantity to 1
        radio.addEventListener("change", function () {
            tickets.forEach(function (other) {
                if (other !== ticket) {
                    other.querySelector("select").value = "0";
                }
            });

            if (select.value === "0") select.value = "1";
            updateSummary();
            showToast(radio.value + " selected.", "info");
        });

        // Changing quantity
        select.addEventListener("change", function () {
            if (parseInt(select.value, 10) > 0) {
                // quantity > 0 means this pass is chosen
                radio.checked = true;
                tickets.forEach(function (other) {
                    if (other !== ticket) {
                        other.querySelector("select").value = "0";
                    }
                });
            } else {
                // quantity 0 means unselect
                radio.checked = false;
            }
            updateSummary();
        });
    });


    /* =========================
       PROMO CODE
    ========================= */

    function applyPromo(silent) {
        const code = promoInput.value.trim().toUpperCase();
        promoInput.value = code;

        if (code === "") {
            appliedPromo = null;
            promoStatus.textContent = "Not applied";
            updateSummary();
            return;
        }

        if (PROMO_CODES[code]) {
            appliedPromo = Object.assign({ code: code }, PROMO_CODES[code]);
            promoStatus.textContent = "Applied";
            if (!silent) showToast("Promo code " + code + " applied.", "success");
        } else {
            appliedPromo = null;
            promoStatus.textContent = "Invalid code";
            if (!silent) showToast("Invalid promo code.", "error");
        }
        updateSummary();
    }

    promoButton.addEventListener("click", function () { applyPromo(); });

    promoInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") applyPromo();
    });


    /* =========================
       ATTENDEE VALIDATION
    ========================= */

    function showError(input, message) {
        clearError(input);
        input.style.outline = "2px solid #d62828";

        const err = document.createElement("div");
        err.className = "field-error";
        err.textContent = message;
        err.style.color = "#d62828";
        err.style.fontSize = "13px";
        err.style.marginTop = "6px";
        input.insertAdjacentElement("afterend", err);
    }

    function clearError(input) {
        input.style.outline = "";
        const next = input.nextElementSibling;
        if (next && next.classList.contains("field-error")) next.remove();
    }

    // ----- one validator per field (each returns true / false) -----

    function validateName() {
        const name = nameInput.value.trim();

        if (name === "") {
            showError(nameInput, "Full name is required.");
            return false;
        }
        if (name.length < 3) {
            showError(nameInput, "Name must be at least 3 characters.");
            return false;
        }
        if (!/^[A-Za-z .'-]+$/.test(name)) {
            showError(nameInput, "Name can contain letters only.");
            return false;
        }
        if (name.indexOf(" ") === -1) {
            showError(nameInput, "Enter first and last name (as on your ID).");
            return false;
        }
        clearError(nameInput);
        return true;
    }

    function validateEmail() {
        const email = emailInput.value.trim();

        if (email === "") {
            showError(emailInput, "Email address is required.");
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            showError(emailInput, "Enter a valid email, e.g. name@example.com");
            return false;
        }
        clearError(emailInput);
        return true;
    }

    function validatePhone() {
        const phone = phoneInput.value.trim();

        if (phone === "") {
            showError(phoneInput, "Mobile number is required.");
            return false;
        }
        if (phone.length !== 10) {
            showError(phoneInput, "Mobile number must be exactly 10 digits.");
            return false;
        }
        if (!/^[6-9]/.test(phone)) {
            showError(phoneInput, "Mobile number must start with 6, 7, 8 or 9.");
            return false;
        }
        clearError(phoneInput);
        return true;
    }

    // validate all three (runs every check so all errors show together)
    function validateAttendee() {
        const a = validateName();
        const b = validateEmail();
        const c = validatePhone();
        return a && b && c;
    }

    // Live validation: check a field when the user leaves it
    nameInput.addEventListener("blur", validateName);
    emailInput.addEventListener("blur", validateEmail);
    phoneInput.addEventListener("blur", validatePhone);

    // Any edit means details must be submitted again
    [nameInput, emailInput, phoneInput].forEach(function (input) {
        input.addEventListener("input", function () {
            attendeeSaved = false;
            submitBtn.textContent = "Submit";
            clearError(input);
        });
    });

    // Only digits in phone, max 10
    phoneInput.addEventListener("input", function () {
        phoneInput.value = phoneInput.value.replace(/\D/g, "").slice(0, 10);
    });

    submitBtn.addEventListener("click", function (e) {
        e.preventDefault();

        if (validateAttendee()) {
            attendeeSaved = true;
            submitBtn.textContent = "Saved ✓";
            showToast("Attendee details saved successfully.", "success");
        } else {
            attendeeSaved = false;
            showToast("Please fix the errors in the form.", "error");
        }
    });


    /* =========================
       CONFIRM BOOKING
    ========================= */

    function showModal(bookingId, selected, quantity, total) {
        const overlay = document.createElement("div");
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-labelledby", "booking-confirmation-title");
        overlay.style.cssText =
            "position:fixed;inset:0;background:rgba(15,23,42,0.55);" +
            "display:flex;align-items:center;justify-content:center;z-index:999;";

        const card = document.createElement("div");
        card.style.cssText =
            "background:white;padding:30px;border-radius:15px;max-width:420px;" +
            "width:90%;text-align:center;border-top:8px solid #ff7117;" +
            "box-shadow:0 10px 30px rgba(0,0,0,0.2);";

        const title = document.createElement("h2");
        title.id = "booking-confirmation-title";
        title.textContent = "Booking Confirmed";
        card.appendChild(title);

        function addLine(label, value) {
            const line = document.createElement("p");
            const labelElement = document.createElement("strong");
            labelElement.textContent = label;
            line.append(labelElement, document.createTextNode(" " + value));
            card.appendChild(line);
        }

        addLine("Booking ID:", bookingId);
        addLine("Passes:", selected.name + " × " + quantity);
        addLine("Attendee:", nameInput.value.trim());
        addLine("Tickets sent to:", emailInput.value.trim());
        addLine("Total:", formatINR(total));

        const note = document.createElement("p");
        note.textContent = "Demo only. No real payment was processed.";
        card.appendChild(note);

        const closeButton = document.createElement("button");
        closeButton.type = "button";
        closeButton.textContent = "OK";
        closeButton.style.cssText =
            "margin-top:20px;padding:12px 30px;border:none;border-radius:10px;" +
            "background:#ff7117;color:white;font-size:16px;font-weight:bold;cursor:pointer;";
        card.appendChild(closeButton);

        overlay.appendChild(card);
        document.body.appendChild(overlay);

        function close() { overlay.remove(); }
        closeButton.addEventListener("click", close);
        overlay.addEventListener("click", function (e) {
            if (e.target === overlay) close();
        });
        closeButton.focus();
    }

    confirmBtn.addEventListener("click", function () {
        const c = calculate();

        if (!c.selected || c.qty === 0) {
            showToast("Please select a pass and quantity first.", "error");
            return;
        }

        if (!validateAttendee()) {
            showToast("Please correct the attendee details.", "error");
            document.querySelector(".attendee").scrollIntoView({ behavior: "smooth" });
            return;
        }

        if (!attendeeSaved) {
            showToast("Click Submit to save your attendee details first.", "error");
            document.querySelector(".attendee").scrollIntoView({ behavior: "smooth" });
            return;
        }

        const bookingId = "EE" + Date.now().toString().slice(-8);
        showToast("Booking confirmed! ID: " + bookingId, "success");

        showModal(bookingId, c.selected, c.qty, c.total);
    });


    /* =========================
       INITIAL STATE
       (matches the order summary shown in the HTML: 2 × General Admission)
    ========================= */

    const searchParams = new URLSearchParams(window.location.search);
    const requestedPass = searchParams.get("pass");
    const requestedQuantity = searchParams.get("quantity");

    if (requestedPass !== null || requestedQuantity !== null) {
        const requestedTicket = Array.from(tickets).find(function (ticket) {
            return ticket.querySelector('input[type="radio"]').value === requestedPass;
        });
        const quantityIsValid = requestedTicket &&
            Array.from(requestedTicket.querySelectorAll("select option")).some(function (option) {
                return option.value === requestedQuantity && Number(option.value) > 0;
            });

        if (quantityIsValid) {
            requestedTicket.querySelector('input[type="radio"]').checked = true;
            requestedTicket.querySelector("select").value = requestedQuantity;
        } else {
            showToast("The selected ticket link is invalid. Please choose a pass.", "error");
        }
    } else {
        const firstTicket = tickets[0];
        firstTicket.querySelector('input[type="radio"]').checked = true;
        firstTicket.querySelector("select").value = "2";
    }

    applyPromo(true);
    updateSummary();
});
