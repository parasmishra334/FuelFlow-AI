
// ============================================================
// FUELFLOW AI
// PROFESSIONAL FRONTEND + SIMULATED PAYMENT GATEWAY
// ============================================================
// IMPORTANT:
// This is a PROTOTYPE payment system.
// It does NOT process real money.
// ============================================================


// ============================================================
// CONFIGURATION
// ============================================================

const API_URL = "http://127.0.0.1:5000";


// Fuel prices used for prototype calculation
const FUEL_PRICES = {
    petrol: 95,
    diesel: 88,
    cng: 82,
    ev: 12
};


// ============================================================
// GLOBAL VARIABLES
// ============================================================

let map = null;

let userMarker = null;

let stationMarkers = [];

let stationLabels = [];

let allStations = [];

let selectedFuelType = "all";

let currentReservation = {
    station: null,
    fuelType: null,
    quantity: 0,
    amount: 0
};


// ============================================================
// PAGE LOAD
// ============================================================

document.addEventListener("DOMContentLoaded", () => {

    console.log("FuelFlow AI frontend loaded.");

    initializeMap();

    loadStations();

    setupDropdownOutsideClick();

    setupQuantityPriceCalculation();

});


// ============================================================
// INITIALIZE MAP
// ============================================================

function initializeMap() {

    const mapElement = document.getElementById("map");

    if (!mapElement) {

        console.error("Map element not found.");

        return;
    }


    map = L.map("map", {
        zoomControl: false
    }).setView(
        [26.4499, 80.3319],
        13
    );


    L.control.zoom({
        position: "bottomright"
    }).addTo(map);


    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,

            attribution:
                "&copy; OpenStreetMap contributors"
        }
    ).addTo(map);


    console.log("Leaflet map initialized.");

}


// ============================================================
// LOAD STATIONS
// ============================================================

async function loadStations() {

    try {

        const response =
            await fetch(`${API_URL}/stations`);


        if (!response.ok) {

            throw new Error(
                `Server returned ${response.status}`
            );

        }


        allStations = await response.json();


        console.log(
            "Stations received:",
            allStations
        );


        displayStations();

        displayStationMarkers();

    }

    catch (error) {

        console.error(
            "Station loading error:",
            error
        );


        const container =
            document.getElementById("stations");


        if (container) {

            container.innerHTML = `

                <div class="station-error">

                    <h3>
                        Unable to load stations
                    </h3>

                    <p>
                        Please make sure the
                        FuelFlow Flask backend
                        is running on port 5000.
                    </p>

                </div>

            `;

        }

    }

}


// ============================================================
// GET USER LOCATION
// ============================================================

function getUserLocation() {

    if (!navigator.geolocation) {

        alert(
            "Geolocation is not supported by your browser."
        );

        return;

    }


    navigator.geolocation.getCurrentPosition(

        position => {

            const latitude =
                position.coords.latitude;

            const longitude =
                position.coords.longitude;


            updateUserLocation(
                latitude,
                longitude
            );

        },

        error => {

            console.error(
                "Location error:",
                error
            );


            alert(
                "Unable to access your location. " +
                "Please allow location permission."
            );

        },

        {
            enableHighAccuracy: true,

            timeout: 10000,

            maximumAge: 0
        }

    );

}


// ============================================================
// UPDATE USER LOCATION
// ============================================================

function updateUserLocation(
    latitude,
    longitude
) {

    if (!map) {
        return;
    }


    if (userMarker) {

        map.removeLayer(userMarker);

    }


    userMarker =
        L.circleMarker(
            [
                latitude,
                longitude
            ],
            {
                radius: 9,

                color: "#ffffff",

                weight: 3,

                fillColor: "#4da3ff",

                fillOpacity: 1
            }
        ).addTo(map);


    userMarker.bindPopup(`

        <div class="map-popup">

            <strong>
                📍 You are here
            </strong>

        </div>

    `);


    map.setView(
        [
            latitude,
            longitude
        ],
        14
    );


    displayStationMarkers(
        latitude,
        longitude
    );


    console.log(
        "User location updated."
    );

}


// ============================================================
// DISPLAY STATION MARKERS
// ============================================================

function displayStationMarkers(
    userLat = null,
    userLng = null
) {

    if (!map) {
        return;
    }


    stationMarkers.forEach(
        marker => {

            map.removeLayer(marker);

        }
    );


    stationMarkers = [];


    stationLabels.forEach(
        label => {

            map.removeLayer(label);

        }
    );


    stationLabels = [];


    const stations =
        getFilteredStations();


    stations.forEach(
        station => {

            const latitude =
                Number(station.latitude);


            const longitude =
                Number(station.longitude);


            const status =
                getStationStatus(station);


            const markerColor =
                getStatusColor(status);


            // ------------------------------------------
            // STATION MARKER
            // ------------------------------------------

            const marker =
                L.circleMarker(
                    [
                        latitude,
                        longitude
                    ],
                    {
                        radius: 9,

                        color: "#ffffff",

                        weight: 2,

                        fillColor:
                            markerColor,

                        fillOpacity: 0.95
                    }
                ).addTo(map);


            // ------------------------------------------
            // POPUP
            // ------------------------------------------

            marker.bindPopup(`

                <div class="station-popup">

                    <div class="popup-title">
                        ${escapeHTML(station.name)}
                    </div>

                    <div class="popup-location">
                        📍 ${escapeHTML(station.location)}
                    </div>

                    <div class="popup-row">

                        <span>
                            Status
                        </span>

                        <strong>
                            ${escapeHTML(status)}
                        </strong>

                    </div>

                    <div class="popup-row">

                        <span>
                            AI Confidence
                        </span>

                        <strong>
                            ${station.confidence ?? "--"}%
                        </strong>

                    </div>

                </div>

            `);


            stationMarkers.push(marker);


            // ------------------------------------------
            // STATION NAME LABEL
            // ------------------------------------------

            const label =
                L.marker(
                    [
                        latitude,
                        longitude
                    ],
                    {
                        interactive: false,

                        icon:
                            L.divIcon({

                                className:
                                    "station-name-marker",

                                html: `

                                    <div class="station-map-label">

                                        ${escapeHTML(
                                            station.name
                                        )}

                                    </div>

                                `,

                                iconSize: null,

                                iconAnchor:
                                    [
                                        0,
                                        32
                                    ]

                            })
                    }
                ).addTo(map);


            stationLabels.push(label);

        }
    );

}


// ============================================================
// FILTERED STATIONS
// ============================================================

function getFilteredStations() {

    if (selectedFuelType === "all") {

        return allStations;

    }


    return allStations.filter(
        station => {

            return (
                station[selectedFuelType] !==
                undefined
            );

        }
    );

}


// ============================================================
// DISPLAY STATION CARDS
// ============================================================

function displayStations() {

    const container =
        document.getElementById("stations");


    if (!container) {
        return;
    }


    const stations =
        getFilteredStations();


    container.innerHTML = "";


    if (stations.length === 0) {

        container.innerHTML = `

            <div class="station-error">

                <h3>
                    No stations found
                </h3>

                <p>
                    No stations are available
                    for this fuel type.
                </p>

            </div>

        `;


        updateStationCount(0);

        return;

    }


    stations.forEach(
        station => {

            container.appendChild(
                createStationCard(station)
            );

        }
    );


    updateStationCount(
        stations.length
    );

}


// ============================================================
// CREATE STATION CARD
// ============================================================

function createStationCard(station) {

    const card =
        document.createElement("article");


    card.className =
        "station-card";


    const status =
        getStationStatus(station);


    const statusClass =
        getStatusClass(status);


    const confidence =
        station.confidence ?? "--";


    const selectedFuel =
        selectedFuelType === "all"

            ? getBestFuelType(station)

            : selectedFuelType;


    const fuelStatus =
        station[selectedFuel] ||
        "Unavailable";


    const safeName =
        escapeHTML(station.name);


    const safeLocation =
        escapeHTML(station.location);


    card.innerHTML = `

        <div class="station-card-header">

            <div class="station-title">

                <div class="station-icon">
                    ⛽
                </div>

                <div>

                    <h3>
                        ${safeName}
                    </h3>

                    <p>
                        ${safeLocation}
                    </p>

                </div>

            </div>


            <span
                class="station-status ${statusClass}"
            >
                ${escapeHTML(status)}
            </span>

        </div>


        <div class="fuel-grid">

            <div class="fuel-item">

                <span>
                    Petrol
                </span>

                <strong>
                    ${escapeHTML(
                        station.petrol || "--"
                    )}
                </strong>

            </div>


            <div class="fuel-item">

                <span>
                    Diesel
                </span>

                <strong>
                    ${escapeHTML(
                        station.diesel || "--"
                    )}
                </strong>

            </div>


            <div class="fuel-item">

                <span>
                    CNG
                </span>

                <strong>
                    ${escapeHTML(
                        station.cng || "--"
                    )}
                </strong>

            </div>


            <div class="fuel-item">

                <span>
                    EV
                </span>

                <strong>
                    ${escapeHTML(
                        station.ev || "--"
                    )}
                </strong>

            </div>

        </div>


        <div class="station-ai">

            <div>

                <small>
                    AI CONFIDENCE
                </small>

                <strong>
                    ${confidence}%
                </strong>

            </div>


            <div>

                <small>
                    SELECTED
                </small>

                <strong>
                    ${capitalizeFuel(selectedFuel)}
                </strong>

            </div>


            <div>

                <small>
                    STATUS
                </small>

                <strong>
                    ${escapeHTML(fuelStatus)}
                </strong>

            </div>

        </div>


        <div class="station-actions">

            <button
                class="reserve-button"
                type="button"
            >

                <span>
                    Reserve Fuel
                </span>

                <span>
                    →
                </span>

            </button>


            <button
                class="direction-button"
                type="button"
            >

                <span>
                    ⌖
                </span>

                <span>
                    View Map
                </span>

            </button>

        </div>

    `;


    const reserveButton =
        card.querySelector(".reserve-button");


    const directionButton =
        card.querySelector(".direction-button");


    reserveButton.addEventListener(
        "click",
        () => {

            openReserveModal(
                station.id,
                selectedFuel
            );

        }
    );


    directionButton.addEventListener(
        "click",
        () => {

            showStationOnMap(
                station.latitude,
                station.longitude
            );

        }
    );


    return card;

}


// ============================================================
// STATION STATUS
// ============================================================

function getStationStatus(station) {

    let fuel =
        selectedFuelType;


    if (fuel === "all") {

        fuel =
            getBestFuelType(station);

    }


    return (
        station[fuel] ||
        "Unavailable"
    );

}


// ============================================================
// BEST FUEL TYPE
// ============================================================

function getBestFuelType(station) {

    const fuels = [
        "petrol",
        "diesel",
        "cng",
        "ev"
    ];


    for (const fuel of fuels) {

        if (
            station[fuel] &&
            station[fuel].toLowerCase() ===
            "available"
        ) {

            return fuel;

        }

    }


    for (const fuel of fuels) {

        if (station[fuel]) {

            return fuel;

        }

    }


    return "petrol";

}


// ============================================================
// STATUS COLOR
// ============================================================

function getStatusColor(status) {

    if (!status) {
        return "#64748b";
    }


    const value =
        status.toLowerCase();


    if (value === "available") {

        return "#4ade80";

    }


    if (value === "low") {

        return "#fbbf24";

    }


    return "#f87171";

}


// ============================================================
// STATUS CLASS
// ============================================================

function getStatusClass(status) {

    if (!status) {
        return "unavailable";
    }


    const value =
        status.toLowerCase();


    if (value === "available") {

        return "available";

    }


    if (value === "low") {

        return "low";

    }


    return "unavailable";

}


// ============================================================
// FUEL DROPDOWN
// ============================================================

function toggleFuelDropdown(event) {

    if (event) {

        event.stopPropagation();

    }


    const wrapper =
        document.getElementById(
            "fuelSelectorWrapper"
        );


    const dropdown =
        document.getElementById(
            "fuelDropdown"
        );


    if (!wrapper || !dropdown) {

        return;

    }


    const isOpen =
        wrapper.classList.contains("open");


    if (isOpen) {

        wrapper.classList.remove("open");

        dropdown.classList.remove("show");

    }

    else {

        wrapper.classList.add("open");

        dropdown.classList.add("show");

    }

}


// ============================================================
// SELECT FUEL
// ============================================================

function selectFuel(
    fuel,
    name,
    description,
    icon
) {

    selectedFuelType =
        fuel;


    const selectedFuel =
        document.getElementById(
            "selectedFuel"
        );


    const selectedDescription =
        document.getElementById(
            "selectedFuelDescription"
        );


    const selectedIcon =
        document.getElementById(
            "selectedFuelIcon"
        );


    if (selectedFuel) {

        selectedFuel.textContent =
            name;

    }


    if (selectedDescription) {

        selectedDescription.textContent =
            description;

    }


    if (selectedIcon) {

        selectedIcon.textContent =
            icon;

    }


    document
        .querySelectorAll(".fuel-option")
        .forEach(option => {

            option.classList.remove("active");

        });


    const selectedOption =
        document.querySelector(
            `.fuel-option[data-fuel="${fuel}"]`
        );


    if (selectedOption) {

        selectedOption.classList.add("active");

    }


    const wrapper =
        document.getElementById(
            "fuelSelectorWrapper"
        );


    const dropdown =
        document.getElementById(
            "fuelDropdown"
        );


    if (wrapper) {

        wrapper.classList.remove("open");

    }


    if (dropdown) {

        dropdown.classList.remove("show");

    }


    displayStations();

    displayStationMarkers();

}


// ============================================================
// OUTSIDE CLICK
// ============================================================

function setupDropdownOutsideClick() {

    document.addEventListener(
        "click",
        event => {

            const wrapper =
                document.getElementById(
                    "fuelSelectorWrapper"
                );


            const dropdown =
                document.getElementById(
                    "fuelDropdown"
                );


            if (
                wrapper &&
                !wrapper.contains(event.target)
            ) {

                wrapper.classList.remove(
                    "open"
                );


                if (dropdown) {

                    dropdown.classList.remove(
                        "show"
                    );

                }

            }

        }
    );

}


// ============================================================
// STATION COUNT
// ============================================================

function updateStationCount(count) {

    const element =
        document.getElementById(
            "stationCountText"
        );


    if (!element) {
        return;
    }


    if (selectedFuelType === "all") {

        element.textContent =
            `Showing ${count} station${
                count !== 1 ? "s" : ""
            }`;

    }

    else {

        element.textContent =
            `Showing ${count} ${
                capitalizeFuel(selectedFuelType)
            } station${
                count !== 1 ? "s" : ""
            }`;

    }

}


// ============================================================
// SHOW STATION ON MAP
// ============================================================

function showStationOnMap(
    latitude,
    longitude
) {

    if (!map) {
        return;
    }


    const lat =
        Number(latitude);


    const lng =
        Number(longitude);


    map.setView(
        [
            lat,
            lng
        ],
        16,
        {
            animate: true
        }
    );


    stationMarkers.forEach(
        marker => {

            const position =
                marker.getLatLng();


            if (
                Math.abs(
                    position.lat - lat
                ) < 0.00001 &&

                Math.abs(
                    position.lng - lng
                ) < 0.00001
            ) {

                marker.openPopup();

            }

        }
    );


    const mapElement =
        document.getElementById("map");


    if (mapElement) {

        mapElement.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }

}


// ============================================================
// RESERVATION MODAL
// ============================================================

function openReserveModal(
    stationId,
    fuelType
) {

    const station =
        allStations.find(
            item =>
                Number(item.id) ===
                Number(stationId)
        );


    if (!station) {

        alert(
            "Station information not found."
        );

        return;

    }


    currentReservation.station =
        station;


    currentReservation.fuelType =
        fuelType;


    const stationName =
        document.getElementById(
            "reserveStationName"
        );


    const fuelElement =
        document.getElementById(
            "reserveFuelType"
        );


    const availability =
        document.getElementById(
            "reserveAvailability"
        );


    const unit =
        document.getElementById(
            "quantityUnit"
        );


    const quantity =
        document.getElementById(
            "fuelQuantity"
        );


    const unitInput =
        document.getElementById(
            "quantityUnitInput"
        );


    if (stationName) {

        stationName.textContent =
            station.name;

    }


    if (fuelElement) {

        fuelElement.textContent =
            capitalizeFuel(fuelType);

    }


    if (availability) {

        availability.textContent =
            station[fuelType] ||
            "Unavailable";

    }


    const unitText =
        fuelType === "ev"
            ? "kWh"
            : "Litres";


    if (unit) {

        unit.textContent =
            unitText;

    }


    if (unitInput) {

        unitInput.textContent =
            unitText;

    }


    if (quantity) {

        quantity.value =
            fuelType === "ev"
                ? 10
                : 5;

    }


    // Calculate initial price
    updateReservationPrice();


    const modal =
        document.getElementById(
            "reserveModal"
        );


    if (modal) {

        modal.classList.add("show");

    }


    document.body.style.overflow =
        "hidden";

}


// ============================================================
// QUANTITY PRICE CALCULATION
// ============================================================

function setupQuantityPriceCalculation() {

    const quantityInput =
        document.getElementById(
            "fuelQuantity"
        );


    if (!quantityInput) {
        return;
    }


    quantityInput.addEventListener(
        "input",
        updateReservationPrice
    );


    quantityInput.addEventListener(
        "change",
        updateReservationPrice
    );

}


// ============================================================
// UPDATE RESERVATION PRICE
// ============================================================

function updateReservationPrice() {

    const fuelType =
        currentReservation.fuelType;


    const quantityInput =
        document.getElementById(
            "fuelQuantity"
        );


    const priceElement =
        document.getElementById(
            "estimatedPrice"
        );


    if (!fuelType || !quantityInput) {

        return;

    }


    const quantity =
        Number(quantityInput.value);


    if (
        !quantity ||
        quantity <= 0
    ) {

        if (priceElement) {

            priceElement.textContent =
                "₹0.00";

        }

        return;

    }


    const pricePerUnit =
        FUEL_PRICES[fuelType] || 0;


    const total =
        quantity * pricePerUnit;


    currentReservation.quantity =
        quantity;


    currentReservation.amount =
        total;


    if (priceElement) {

        priceElement.textContent =
            formatCurrency(total);

    }

}


// ============================================================
// CLOSE RESERVATION MODAL
// ============================================================

function closeReserveModal() {

    const modal =
        document.getElementById(
            "reserveModal"
        );


    if (modal) {

        modal.classList.remove("show");

    }


    document.body.style.overflow =
        "";

}


// ============================================================
// CONFIRM RESERVATION
// ============================================================
// Opens our own simulated payment gateway.
// ============================================================

async function confirmReservation() {

    const station =
        currentReservation.station;


    const fuelType =
        currentReservation.fuelType;


    if (
        !station ||
        !fuelType
    ) {

        alert(
            "Please select a station first."
        );

        return;

    }


    const quantityInput =
        document.getElementById(
            "fuelQuantity"
        );


    const quantity =
        Number(
            quantityInput
                ? quantityInput.value
                : 0
        );


    if (
        !quantity ||
        quantity <= 0
    ) {

        alert(
            "Please enter a valid quantity."
        );

        return;

    }


    const availability =
        station[fuelType];


    if (
        availability &&
        availability.toLowerCase() ===
        "unavailable"
    ) {

        alert(
            `${capitalizeFuel(
                fuelType
            )} is currently unavailable.`
        );

        return;

    }


    const amount =
        quantity *
        (FUEL_PRICES[fuelType] || 0);


    currentReservation.quantity =
        quantity;


    currentReservation.amount =
        amount;


    const button =
        document.querySelector(
            "#reserveModal .reserve-confirm-button"
        );


    if (button) {

        button.disabled = true;

        button.innerHTML = `

            <span>
                Preparing payment...
            </span>

            <span class="button-spinner"></span>

        `;

    }


    // Small professional transition
    await wait(700);


    closeReserveModal();


    resetConfirmButton();


    openPaymentGateway();

}


// ============================================================
// RESET CONFIRM BUTTON
// ============================================================

function resetConfirmButton() {

    const button =
        document.querySelector(
            "#reserveModal .reserve-confirm-button"
        );


    if (!button) {
        return;
    }


    button.disabled = false;


    button.innerHTML = `

        <span>
            Continue to Payment
        </span>

        <span>
            →
        </span>

    `;

}


// ============================================================
// PAYMENT GATEWAY
// ============================================================

function openPaymentGateway() {

    removePaymentGateway();


    const station =
        currentReservation.station;


    const fuelType =
        currentReservation.fuelType;


    const quantity =
        currentReservation.quantity;


    const amount =
        currentReservation.amount;


    const unit =
        fuelType === "ev"
            ? "kWh"
            : "L";


    // Generate a new QR every time
    const qrData =
        generateRandomUPIData(
            amount
        );


    const overlay =
        document.createElement("div");


    overlay.id =
        "fuelPaymentGateway";


    overlay.innerHTML = `

        <div class="ff-payment-overlay">

            <div class="ff-payment-modal">

                <button
                    class="ff-payment-close"
                    id="closePaymentGateway"
                >
                    ×
                </button>


                <div class="ff-payment-header">

                    <div class="ff-payment-brand">

                        <div class="ff-payment-logo">
                            ⛽
                        </div>

                        <div>

                            <strong>
                                FuelFlow
                            </strong>

                            <span>
                                Secure Checkout
                            </span>

                        </div>

                    </div>


                    <div class="ff-payment-secure">
                        🔒 Secure
                    </div>

                </div>


                <div class="ff-payment-divider"></div>


                <div class="ff-payment-station">

                    <div>

                        <small>
                            RESERVATION
                        </small>

                        <strong>
                            ${escapeHTML(
                                station.name
                            )}
                        </strong>

                        <span>
                            ${capitalizeFuel(
                                fuelType
                            )} · ${quantity} ${unit}
                        </span>

                    </div>


                    <div class="ff-payment-total">

                        <small>
                            TOTAL
                        </small>

                        <strong>
                            ${formatCurrency(amount)}
                        </strong>

                    </div>

                </div>


                <div class="ff-payment-title">
                    Choose payment method
                </div>


                <div class="ff-payment-methods">

                    <button
                        class="ff-method active"
                        data-method="upi"
                    >

                        <span class="ff-method-icon">
                            📱
                        </span>

                        <span>
                            UPI
                        </span>

                    </button>


                    <button
                        class="ff-method"
                        data-method="card"
                    >

                        <span class="ff-method-icon">
                            💳
                        </span>

                        <span>
                            Credit Card
                        </span>

                    </button>


                    <button
                        class="ff-method"
                        data-method="debit"
                    >

                        <span class="ff-method-icon">
                            💳
                        </span>

                        <span>
                            Debit Card
                        </span>

                    </button>

                </div>


                <div
                    class="ff-payment-body"
                    id="ffPaymentBody"
                >

                    ${createUPIPaymentBody(
                        qrData,
                        amount
                    )}

                </div>


                <div class="ff-payment-footer">

                    <div class="ff-payment-security">

                        <span>
                            🔐
                        </span>

                        <div>

                            <strong>
                                Protected checkout
                            </strong>

                            <small>
                                This is a FuelFlow prototype payment.
                            </small>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    `;


    document.body.appendChild(
        overlay
    );


    injectPaymentGatewayStyles();


    setupPaymentGatewayEvents(
        qrData,
        amount
    );


    document.body.style.overflow =
        "hidden";

}


// ============================================================
// UPI PAYMENT BODY
// ============================================================

function createUPIPaymentBody(
    qrData,
    amount
) {

    return `

        <div class="ff-upi-panel">

            <div class="ff-qr-section">

                <div class="ff-qr-frame">

                    <div
                        class="ff-qr-code"
                        id="ffQRCode"
                    >
                        ${generateFakeQR(qrData)}
                    </div>

                </div>


                <div class="ff-qr-label">

                    <strong>
                        Scan to pay
                    </strong>

                    <span>
                        Open any UPI app
                    </span>

                </div>

            </div>


            <div class="ff-upi-divider">

                <span>
                    OR
                </span>

            </div>


            <div class="ff-upi-input-area">

                <label>
                    Enter UPI ID
                </label>

                <input
                    type="text"
                    id="ffUPIInput"
                    placeholder="yourname@upi"
                    autocomplete="off"
                >

                <button
                    class="ff-pay-button"
                    id="ffUPIPayButton"
                >

                    <span>
                        Pay ${formatCurrency(amount)}
                    </span>

                    <span>
                        →
                    </span>

                </button>

            </div>

        </div>

    `;

}


// ============================================================
// CARD PAYMENT BODY
// ============================================================

function createCardPaymentBody(
    amount,
    cardType
) {

    const title =
        cardType === "debit"
            ? "Debit Card"
            : "Credit Card";


    return `

        <div class="ff-card-panel">

            <div class="ff-card-heading">

                <div>

                    <strong>
                        ${title}
                    </strong>

                    <span>
                        Enter your card details
                    </span>

                </div>

                <span class="ff-card-chip">
                    💳
                </span>

            </div>


            <label>
                Cardholder name
            </label>

            <input
                type="text"
                id="ffCardName"
                placeholder="Your name"
                autocomplete="off"
            >


            <label>
                Card number
            </label>

            <input
                type="text"
                id="ffCardNumber"
                maxlength="19"
                placeholder="1234 5678 9012 3456"
                autocomplete="off"
            >


            <div class="ff-card-row">

                <div>

                    <label>
                        Expiry
                    </label>

                    <input
                        type="text"
                        id="ffCardExpiry"
                        maxlength="5"
                        placeholder="MM/YY"
                        autocomplete="off"
                    >

                </div>


                <div>

                    <label>
                        CVV
                    </label>

                    <input
                        type="password"
                        id="ffCardCVV"
                        maxlength="3"
                        placeholder="•••"
                        autocomplete="off"
                    >

                </div>

            </div>


            <button
                class="ff-pay-button"
                id="ffCardPayButton"
            >

                <span>
                    Pay ${formatCurrency(amount)}
                </span>

                <span>
                    →
                </span>

            </button>


            <p class="ff-demo-note">
                Demo payment only — no real card is charged.
            </p>

        </div>

    `;

}


// ============================================================
// PAYMENT METHOD EVENTS
// ============================================================

function setupPaymentGatewayEvents(
    initialQR,
    amount
) {

    const methods =
        document.querySelectorAll(
            ".ff-method"
        );


    methods.forEach(method => {

        method.addEventListener(
            "click",
            () => {

                methods.forEach(item => {

                    item.classList.remove(
                        "active"
                    );

                });


                method.classList.add(
                    "active"
                );


                const type =
                    method.dataset.method;


                const body =
                    document.getElementById(
                        "ffPaymentBody"
                    );


                if (!body) {
                    return;
                }


                if (type === "upi") {

                    body.innerHTML =
                        createUPIPaymentBody(
                            initialQR,
                            amount
                        );


                    setupUPIPayButton();

                }


                else if (type === "card") {

                    body.innerHTML =
                        createCardPaymentBody(
                            amount,
                            "credit"
                        );


                    setupCardPaymentButton();

                }


                else if (type === "debit") {

                    body.innerHTML =
                        createCardPaymentBody(
                            amount,
                            "debit"
                        );


                    setupCardPaymentButton();

                }

            }
        );

    });


    setupUPIPayButton();


    const closeButton =
        document.getElementById(
            "closePaymentGateway"
        );


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            closePaymentGateway
        );

    }


    const overlay =
        document.querySelector(
            ".ff-payment-overlay"
        );


    if (overlay) {

        overlay.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    overlay
                ) {

                    closePaymentGateway();

                }

            }
        );

    }

}


// ============================================================
// UPI PAY BUTTON
// ============================================================

function setupUPIPayButton() {

    const button =
        document.getElementById(
            "ffUPIPayButton"
        );


    if (!button) {
        return;
    }


    button.addEventListener(
        "click",
        () => {

            const upi =
                document.getElementById(
                    "ffUPIInput"
                );


            if (
                !upi ||
                !upi.value.trim()
            ) {

                alert(
                    "Please enter a UPI ID to continue."
                );

                return;

            }


            processDemoPayment(
                "UPI"
            );

        }
    );

}


// ============================================================
// CARD PAYMENT BUTTON
// ============================================================

function setupCardPaymentButton() {

    const button =
        document.getElementById(
            "ffCardPayButton"
        );


    if (!button) {
        return;
    }


    button.addEventListener(
        "click",
        () => {

            const name =
                document.getElementById(
                    "ffCardName"
                );


            const number =
                document.getElementById(
                    "ffCardNumber"
                );


            const expiry =
                document.getElementById(
                    "ffCardExpiry"
                );


            const cvv =
                document.getElementById(
                    "ffCardCVV"
                );


            if (
                !name ||
                !name.value.trim()
            ) {

                alert(
                    "Please enter the cardholder name."
                );

                return;

            }


            if (
                !number ||
                number.value.replace(
                    /\s/g,
                    ""
                ).length < 12
            ) {

                alert(
                    "Please enter a valid card number."
                );

                return;

            }


            if (
                !expiry ||
                expiry.value.length < 5
            ) {

                alert(
                    "Please enter a valid expiry date."
                );

                return;

            }


            if (
                !cvv ||
                cvv.value.length < 3
            ) {

                alert(
                    "Please enter a valid CVV."
                );

                return;

            }


            processDemoPayment(
                "Card"
            );

        }
    );

}


// ============================================================
// DEMO PAYMENT PROCESSING
// ============================================================

function processDemoPayment(
    method
) {

    const buttons =
        document.querySelectorAll(
            ".ff-pay-button"
        );


    buttons.forEach(button => {

        button.disabled = true;

        button.innerHTML = `

            <span>
                Processing payment...
            </span>

            <span class="ff-loading-spinner"></span>

        `;

    });


    setTimeout(
        () => {

            const paymentId =
                generatePaymentID();


            closePaymentGateway();


            showSuccessModal(
                currentReservation.station,
                currentReservation.fuelType,
                currentReservation.quantity,
                {
                    success: true,

                    payment_id:
                        paymentId,

                    payment_method:
                        method,

                    amount:
                        currentReservation.amount
                }
            );

        },
        1600
    );

}


// ============================================================
// CLOSE PAYMENT GATEWAY
// ============================================================

function closePaymentGateway() {

    removePaymentGateway();


    document.body.style.overflow =
        "";

}


// ============================================================
// REMOVE PAYMENT GATEWAY
// ============================================================

function removePaymentGateway() {

    const gateway =
        document.getElementById(
            "fuelPaymentGateway"
        );


    if (gateway) {

        gateway.remove();

    }

}


// ============================================================
// RANDOM UPI DATA
// ============================================================

function generateRandomUPIData(
    amount
) {

    const randomNumber =
        Math.floor(
            100000 +
            Math.random() * 900000
        );


    const transaction =
        `FUELFLOW${randomNumber}`;


    return `upi://pay?pa=fuelflow${randomNumber}@upi&pn=FuelFlow%20AI&am=${amount.toFixed(2)}&cu=INR&tn=${transaction}`;

}


// ============================================================
// FAKE QR GENERATOR
// ============================================================
// Creates a visual QR-like pattern for prototype purposes.
// ============================================================

function generateFakeQR(
    seed
) {

    let hash = 0;


    for (
        let i = 0;
        i < seed.length;
        i++
    ) {

        hash =
            (
                (
                    hash << 5
                ) -
                hash
            ) +
            seed.charCodeAt(i);

        hash |= 0;

    }


    const size = 21;

    let html =
        `<div class="ff-qr-grid">`;


    for (
        let row = 0;
        row < size;
        row++
    ) {

        for (
            let col = 0;
            col < size;
            col++
        ) {

            let filled =
                (
                    (
                        row * 17 +
                        col * 31 +
                        hash
                    ) %
                    7
                ) < 3;


            // Finder patterns
            if (
                isFinderPattern(
                    row,
                    col,
                    0,
                    0
                )
            ) {

                filled =
                    finderPixel(
                        row,
                        col,
                        0,
                        0
                    );

            }


            if (
                isFinderPattern(
                    row,
                    col,
                    0,
                    14
                )
            ) {

                filled =
                    finderPixel(
                        row,
                        col,
                        0,
                        14
                    );

            }


            if (
                isFinderPattern(
                    row,
                    col,
                    14,
                    0
                )
            ) {

                filled =
                    finderPixel(
                        row,
                        col,
                        14,
                        0
                    );

            }


            html +=
                `<span class="${
                    filled
                        ? "ff-qr-black"
                        : "ff-qr-white"
                }"></span>`;

        }

    }


    html +=
        `</div>`;


    return html;

}


// ============================================================
// QR FINDER PATTERN
// ============================================================

function isFinderPattern(
    row,
    col,
    startRow,
    startCol
) {

    return (
        row >= startRow &&
        row < startRow + 7 &&
        col >= startCol &&
        col < startCol + 7
    );

}


// ============================================================
// QR FINDER PIXEL
// ============================================================

function finderPixel(
    row,
    col,
    startRow,
    startCol
) {

    const r =
        row - startRow;


    const c =
        col - startCol;


    return (
        r === 0 ||
        r === 6 ||
        c === 0 ||
        c === 6 ||
        (
            r >= 2 &&
            r <= 4 &&
            c >= 2 &&
            c <= 4
        )
    );

}


// ============================================================
// SUCCESS MODAL
// ============================================================

function showSuccessModal(
    station,
    fuelType,
    quantity,
    paymentData
) {

    const message =
        document.getElementById(
            "successMessage"
        );


    const unit =
        fuelType === "ev"
            ? "kWh"
            : "litres";


    const amount =
        paymentData &&
        paymentData.amount
            ? paymentData.amount
            : currentReservation.amount;


    if (message) {

        message.innerHTML = `

            <strong>
                ${quantity}
                ${unit}
                of
                ${capitalizeFuel(
                    fuelType
                )}
            </strong>

            has been successfully
            reserved at

            <strong>
                ${escapeHTML(
                    station.name
                )}
            </strong>.

            <br><br>

            <span class="payment-success-text">
                Payment verified successfully.
            </span>

            <br><br>

            <strong>
                Amount paid:
                ${formatCurrency(amount)}
            </strong>

            ${
                paymentData &&
                paymentData.payment_id

                    ? `

                        <br><br>

                        <small>
                            Payment ID:
                            ${escapeHTML(
                                paymentData.payment_id
                            )}
                        </small>

                        <br>

                        <small>
                            Method:
                            ${escapeHTML(
                                paymentData.payment_method ||
                                "Prototype Payment"
                            )}
                        </small>

                    `

                    : ""
            }

        `;

    }


    const modal =
        document.getElementById(
            "successModal"
        );


    if (modal) {

        modal.classList.add("show");

    }


    document.body.style.overflow =
        "hidden";

}


// ============================================================
// CLOSE SUCCESS MODAL
// ============================================================

function closeSuccessModal() {

    const modal =
        document.getElementById(
            "successModal"
        );


    if (modal) {

        modal.classList.remove("show");

    }


    document.body.style.overflow =
        "";

}


// ============================================================
// CLOSE MODALS OUTSIDE
// ============================================================

document.addEventListener(
    "click",
    event => {

        const reserveModal =
            document.getElementById(
                "reserveModal"
            );


        const successModal =
            document.getElementById(
                "successModal"
            );


        if (
            event.target ===
            reserveModal
        ) {

            closeReserveModal();

        }


        if (
            event.target ===
            successModal
        ) {

            closeSuccessModal();

        }

    }
);


// ============================================================
// ESCAPE KEY
// ============================================================

document.addEventListener(
    "keydown",
    event => {

        if (
            event.key ===
            "Escape"
        ) {

            closeReserveModal();

            closeSuccessModal();

            closePaymentGateway();

        }

    }
);


// ============================================================
// CAPITALIZE FUEL
// ============================================================

function capitalizeFuel(fuel) {

    if (!fuel) {
        return "";
    }


    if (
        fuel.toLowerCase() ===
        "ev"
    ) {

        return "EV Charging";

    }


    return (
        fuel.charAt(0).toUpperCase() +
        fuel.slice(1)
    );

}


// ============================================================
// CURRENCY FORMAT
// ============================================================

function formatCurrency(amount) {

    return new Intl.NumberFormat(
        "en-IN",
        {
            style: "currency",

            currency: "INR",

            minimumFractionDigits: 2
        }
    ).format(amount);

}


// ============================================================
// GENERATE PAYMENT ID
// ============================================================

function generatePaymentID() {

    const random =
        Math.floor(
            10000000 +
            Math.random() * 90000000
        );


    return `pay_FF${random}`;

}


// ============================================================
// WAIT
// ============================================================

function wait(ms) {

    return new Promise(
        resolve =>
            setTimeout(
                resolve,
                ms
            )
    );

}


// ============================================================
// ESCAPE HTML
// ============================================================

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


// ============================================================
// PAYMENT GATEWAY STYLES
// ============================================================
// Injected dynamically so you DO NOT need to modify style.css.
// ============================================================

function injectPaymentGatewayStyles() {

    if (
        document.getElementById(
            "ffPaymentGatewayStyles"
        )
    ) {

        return;

    }


    const style =
        document.createElement("style");


    style.id =
        "ffPaymentGatewayStyles";


    style.textContent = `

        #fuelPaymentGateway {

            position: fixed;

            inset: 0;

            z-index: 99999;

        }


        .ff-payment-overlay {

            position: absolute;

            inset: 0;

            display: flex;

            align-items: center;

            justify-content: center;

            padding: 24px;

            background:
                rgba(2, 5, 10, 0.88);

            backdrop-filter:
                blur(18px);

            -webkit-backdrop-filter:
                blur(18px);

            animation:
                ffFadeIn .22s ease;

        }


        .ff-payment-modal {

            position: relative;

            width: min(
                560px,
                100%
            );

            max-height:
                calc(100vh - 40px);

            overflow-y: auto;

            border:
                1px solid rgba(
                    255,
                    255,
                    255,
                    .10
                );

            border-radius: 26px;

            background:
                linear-gradient(
                    145deg,
                    #101722,
                    #080c12
                );

            box-shadow:
                0 30px 100px
                rgba(0,0,0,.65);

            color: #f8fafc;

            animation:
                ffPaymentIn .3s ease;

        }


        .ff-payment-close {

            position: absolute;

            top: 18px;

            right: 18px;

            width: 38px;

            height: 38px;

            border: 1px solid
                rgba(255,255,255,.10);

            border-radius: 50%;

            background:
                rgba(255,255,255,.05);

            color: #cbd5e1;

            font-size: 24px;

            cursor: pointer;

            transition: .2s ease;

        }


        .ff-payment-close:hover {

            background:
                rgba(255,255,255,.10);

            color: #fff;

            transform:
                rotate(90deg);

        }


        .ff-payment-header {

            display: flex;

            align-items: center;

            justify-content: space-between;

            padding: 26px 28px 20px;

        }


        .ff-payment-brand {

            display: flex;

            align-items: center;

            gap: 13px;

        }


        .ff-payment-logo {

            width: 46px;

            height: 46px;

            display: grid;

            place-items: center;

            border-radius: 14px;

            background:
                linear-gradient(
                    135deg,
                    #2563eb,
                    #4da3ff
                );

            box-shadow:
                0 8px 25px
                rgba(59,130,246,.25);

            font-size: 22px;

        }


        .ff-payment-brand strong {

            display: block;

            font-size: 17px;

            letter-spacing: -.3px;

        }


        .ff-payment-brand span {

            display: block;

            margin-top: 3px;

            color: #64748b;

            font-size: 11px;

            text-transform: uppercase;

            letter-spacing: 1px;

        }


        .ff-payment-secure {

            padding: 7px 11px;

            border: 1px solid
                rgba(74,222,128,.18);

            border-radius: 999px;

            background:
                rgba(74,222,128,.06);

            color: #86efac;

            font-size: 11px;

            font-weight: 700;

        }


        .ff-payment-divider {

            height: 1px;

            background:
                rgba(255,255,255,.07);

        }


        .ff-payment-station {

            display: flex;

            align-items: center;

            justify-content: space-between;

            gap: 20px;

            margin: 20px 28px;

            padding: 17px;

            border:
                1px solid rgba(
                    255,
                    255,
                    255,
                    .07
                );

            border-radius: 16px;

            background:
                rgba(255,255,255,.025);

        }


        .ff-payment-station small,
        .ff-payment-total small {

            display: block;

            color: #64748b;

            font-size: 9px;

            font-weight: 800;

            letter-spacing: 1.4px;

        }


        .ff-payment-station strong {

            display: block;

            margin-top: 5px;

            font-size: 14px;

        }


        .ff-payment-station span {

            display: block;

            margin-top: 4px;

            color: #94a3b8;

            font-size: 12px;

        }


        .ff-payment-total {

            text-align: right;

        }


        .ff-payment-total strong {

            display: block;

            margin-top: 5px;

            color: #60a5fa;

            font-size: 20px;

        }


        .ff-payment-title {

            margin:
                0 28px 13px;

            font-size: 14px;

            font-weight: 700;

        }


        .ff-payment-methods {

            display: grid;

            grid-template-columns:
                repeat(3, 1fr);

            gap: 9px;

            margin:
                0 28px 20px;

        }


        .ff-method {

            display: flex;

            flex-direction: column;

            align-items: center;

            gap: 7px;

            padding: 13px 7px;

            border:
                1px solid rgba(
                    255,
                    255,
                    255,
                    .07
                );

            border-radius: 14px;

            background:
                rgba(255,255,255,.025);

            color: #94a3b8;

            cursor: pointer;

            transition: .2s ease;

            font-family: inherit;

            font-size: 11px;

            font-weight: 600;

        }


        .ff-method:hover {

            border-color:
                rgba(77,163,255,.35);

            color: #e2e8f0;

        }


        .ff-method.active {

            border-color:
                rgba(77,163,255,.65);

            background:
                rgba(77,163,255,.09);

            color: #fff;

            box-shadow:
                inset 0 0 0 1px
                rgba(77,163,255,.12);

        }


        .ff-method-icon {

            font-size: 20px;

        }


        .ff-payment-body {

            margin: 0 28px;

        }


        .ff-upi-panel {

            padding: 20px;

            border:
                1px solid rgba(
                    255,
                    255,
                    255,
                    .07
                );

            border-radius: 20px;

            background:
                rgba(255,255,255,.025);

        }


        .ff-qr-section {

            display: flex;

            flex-direction: column;

            align-items: center;

        }


        .ff-qr-frame {

            padding: 11px;

            border-radius: 17px;

            background: #fff;

            box-shadow:
                0 12px 35px
                rgba(0,0,0,.35);

        }


        .ff-qr-code {

            width: 160px;

            height: 160px;

        }


        .ff-qr-grid {

            width: 100%;

            height: 100%;

            display: grid;

            grid-template-columns:
                repeat(21, 1fr);

            grid-template-rows:
                repeat(21, 1fr);

        }


        .ff-qr-black {

            background: #05070a;

        }


        .ff-qr-white {

            background: #ffffff;

        }


        .ff-qr-label {

            margin-top: 12px;

            text-align: center;

        }


        .ff-qr-label strong {

            display: block;

            font-size: 13px;

        }


        .ff-qr-label span {

            display: block;

            margin-top: 3px;

            color: #64748b;

            font-size: 11px;

        }


        .ff-upi-divider {

            display: flex;

            align-items: center;

            gap: 10px;

            margin: 18px 0;

            color: #475569;

            font-size: 10px;

            font-weight: 700;

        }


        .ff-upi-divider::before,
        .ff-upi-divider::after {

            content: "";

            flex: 1;

            height: 1px;

            background:
                rgba(255,255,255,.07);

        }


        .ff-upi-input-area label,
        .ff-card-panel label {

            display: block;

            margin-bottom: 7px;

            color: #94a3b8;

            font-size: 10px;

            font-weight: 700;

            text-transform: uppercase;

            letter-spacing: .8px;

        }


        .ff-upi-input-area input,
        .ff-card-panel input {

            width: 100%;

            box-sizing: border-box;

            padding: 13px 14px;

            margin-bottom: 13px;

            border:
                1px solid rgba(
                    255,
                    255,
                    255,
                    .09
                );

            border-radius: 11px;

            outline: none;

            background:
                rgba(0,0,0,.20);

            color: #fff;

            font-family: inherit;

            font-size: 13px;

            transition: .2s ease;

        }


        .ff-upi-input-area input:focus,
        .ff-card-panel input:focus {

            border-color:
                rgba(77,163,255,.65);

            box-shadow:
                0 0 0 3px
                rgba(77,163,255,.08);

        }


        .ff-pay-button {

            width: 100%;

            display: flex;

            align-items: center;

            justify-content: space-between;

            padding: 14px 17px;

            margin-top: 4px;

            border: none;

            border-radius: 12px;

            background:
                linear-gradient(
                    135deg,
                    #2563eb,
                    #3b82f6
                );

            color: #fff;

            font-family: inherit;

            font-size: 13px;

            font-weight: 800;

            cursor: pointer;

            box-shadow:
                0 10px 25px
                rgba(37,99,235,.20);

            transition: .2s ease;

        }


        .ff-pay-button:hover {

            transform:
                translateY(-1px);

            box-shadow:
                0 14px 30px
                rgba(37,99,235,.30);

        }


        .ff-pay-button:disabled {

            opacity: .7;

            cursor:
                not-allowed;

            transform: none;

        }


        .ff-card-panel {

            padding: 20px;

            border:
                1px solid rgba(
                    255,
                    255,
                    255,
                    .07
                );

            border-radius: 20px;

            background:
                rgba(255,255,255,.025);

        }


        .ff-card-heading {

            display: flex;

            align-items: center;

            justify-content: space-between;

            margin-bottom: 18px;

        }


        .ff-card-heading strong {

            display: block;

            font-size: 14px;

        }


        .ff-card-heading span {

            display: block;

            margin-top: 4px;

            color: #64748b;

            font-size: 11px;

        }


        .ff-card-chip {

            padding: 9px;

            border-radius: 10px;

            background:
                rgba(77,163,255,.08);

            font-size: 18px !important;

        }


        .ff-card-row {

            display: grid;

            grid-template-columns:
                1fr 1fr;

            gap: 12px;

        }


        .ff-demo-note {

            margin:
                12px 0 0;

            color: #64748b;

            text-align: center;

            font-size: 10px;

        }


        .ff-payment-footer {

            padding:
                18px 28px 24px;

        }


        .ff-payment-security {

            display: flex;

            align-items: center;

            gap: 10px;

            padding: 11px 13px;

            border-radius: 12px;

            background:
                rgba(255,255,255,.025);

        }


        .ff-payment-security > span {

            font-size: 17px;

        }


        .ff-payment-security strong {

            display: block;

            color: #cbd5e1;

            font-size: 10px;

        }


        .ff-payment-security small {

            display: block;

            margin-top: 3px;

            color: #64748b;

            font-size: 9px;

        }


        .ff-loading-spinner {

            width: 15px;

            height: 15px;

            border:
                2px solid
                rgba(255,255,255,.3);

            border-top-color:
                #fff;

            border-radius: 50%;

            animation:
                ffSpin .7s linear infinite;

        }


        @keyframes ffSpin {

            to {
                transform: rotate(360deg);
            }

        }


        @keyframes ffFadeIn {

            from {
                opacity: 0;
            }

            to {
                opacity: 1;
            }

        }


        @keyframes ffPaymentIn {

            from {

                opacity: 0;

                transform:
                    translateY(20px)
                    scale(.97);

            }

            to {

                opacity: 1;

                transform:
                    translateY(0)
                    scale(1);

            }

        }


        @media (max-width: 600px) {

            .ff-payment-overlay {

                padding: 10px;

            }


            .ff-payment-modal {

                border-radius: 20px;

            }


            .ff-payment-header {

                padding:
                    20px 18px 16px;

            }


            .ff-payment-station {

                margin:
                    15px 18px;

            }


            .ff-payment-title {

                margin-left: 18px;

                margin-right: 18px;

            }


            .ff-payment-methods {

                margin-left: 18px;

                margin-right: 18px;

            }


            .ff-payment-body {

                margin:
                    0 18px;

            }


            .ff-payment-footer {

                padding:
                    15px 18px 18px;

            }


            .ff-qr-code {

                width: 140px;

                height: 140px;

            }

        }

    `;


    document.head.appendChild(
        style
    );

}


// ============================================================
// CONSOLE
// ============================================================

console.log(`

============================================================
FUELFLOW AI
============================================================

✓ Professional dark UI
✓ Blue premium accent
✓ Leaflet map
✓ Live location
✓ Station names on map
✓ Fuel filtering
✓ Station availability
✓ AI confidence
✓ Reservation flow
✓ Dynamic fuel pricing
✓ Simulated payment gateway
✓ UPI payment
✓ Random QR generation
✓ Credit Card option
✓ Debit Card option
✓ Payment processing animation
✓ Payment ID generation
✓ Reservation confirmation

Payment Mode:
PROTOTYPE / DEMO

Backend:
${API_URL}

============================================================

`);

