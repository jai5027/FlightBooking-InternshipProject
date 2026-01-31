// =======================================================
// GLOBAL TRAVELLER COUNTS
// =======================================================
let adults = 1;
let children = 0;
let infants = 0;


// =======================================================
// DOM READY
// =======================================================
document.addEventListener("DOMContentLoaded", function () {

  // =======================================================
  // ROUND / ONE WAY TOGGLE
  // =======================================================
  const roundTripRadio = document.getElementById("roundTrip");
  const oneWayRadio = document.getElementById("oneWay");
  const returnDateBox = document.getElementById("returnDateBox");

  if (roundTripRadio && oneWayRadio && returnDateBox) {

    function toggleReturnDate() {
      if (oneWayRadio.checked) {
        returnDateBox.classList.add("hidden");
      } else {
        returnDateBox.classList.remove("hidden");
      }
    }

    roundTripRadio.addEventListener("change", toggleReturnDate);
    oneWayRadio.addEventListener("change", toggleReturnDate);
    toggleReturnDate();
  }


  // =======================================================
  // INPUT ELEMENTS
  // =======================================================
  const fromInput = document.getElementById("from");
  const toInput = document.getElementById("to");

  const fromSuggestions = document.getElementById("from-suggestions");
  const toSuggestions = document.getElementById("to-suggestions");

  const departureDateInput = document.getElementById("departureDate");
  const submitBtn = document.getElementById("submitBtn");
  const loader = document.getElementById("loader");
  const fromCityEl = document.getElementById("fromCity");
  const toCityEl = document.getElementById("toCity");

  // =======================================================
  // SEARCH SUBMIT
  // =======================================================
  if (submitBtn && fromInput && toInput) {

    submitBtn.addEventListener("click", async () => {

      if (!fromInput.value.trim() || !toInput.value.trim()) {
        alert("Origin & Destination required");
        return;
      }

      fromCityEl.innerText = fromInput.value;
      toCityEl.innerText = toInput.value;
      
      loader.classList.remove("hidden");
     

      const requestData = {
        origin: fromInput.value.trim(),
        destination: toInput.value.trim(),
        preferredDepartureTime: departureDateInput?.value,

        journeyType: 1,

        adultCount: adults,
        childCount: children,
        infantCount: infants,

        flightCabinClass: 1,
        directFlight: false,
        oneStopFlight: false,

        preferredAirlines: [],
        excludeAirlines: [],
        sources: ["GDS"]
      };

      console.log("REQUEST →", requestData);

      try {
        const response = await fetch(
          "http://localhost:4000/api/flights/flightssearch",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestData)
          }
        );

        const data = await response.json();

        console.log("RESPONSE →", data);

        if (response.ok) {
          localStorage.setItem(
            "flightResults",
            JSON.stringify(data)
          );

loader.classList.add("hidden");

          window.location.href = "index.html";
        } else {
          alert(data.error || "Flight search failed");
        }

      } catch (err) {
          loader.classList.add("hidden");
        console.error(err);
        alert("Server not responding");
      }
    });
  }


  // =======================================================
  // AIRPORT AUTOCOMPLETE
  // =======================================================
  async function fetchLocations(query) {
    if (!query.trim()) return [];

    try {
      const res = await fetch(
        `http://localhost:4000/api/flights/airportcode?search=${query}`
      );

      const data = await res.json();

      return (
        data.locations ||
        data.data ||
        data.airports ||
        data ||
        []
      );

    } catch {
      return [];
    }
  }


  function showSuggestions(inputEl, suggestionEl, locations) {

    if (!suggestionEl) return;

    suggestionEl.innerHTML = "";

    if (!locations.length) {
      suggestionEl.style.display = "none";
      return;
    }

    locations.forEach(loc => {
      const div = document.createElement("div");
      div.className = "suggestion-item";

      div.textContent =
        `${loc.citycode || ""} - ${loc.cityname || ""} (${loc.code || ""})`;

      div.onclick = () => {
        inputEl.value = loc.code || loc.citycode;
        suggestionEl.innerHTML = "";
        suggestionEl.style.display = "none";
      };

      suggestionEl.appendChild(div);
    });

    suggestionEl.style.display = "block";
  }


  function debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }


  if (fromInput && fromSuggestions) {
    fromInput.addEventListener(
      "input",
      debounce(async e => {
        const locs = await fetchLocations(e.target.value);
        showSuggestions(fromInput, fromSuggestions, locs);
      })
    );
  }

  if (toInput && toSuggestions) {
    toInput.addEventListener(
      "input",
      debounce(async e => {
        const locs = await fetchLocations(e.target.value);
        showSuggestions(toInput, toSuggestions, locs);
      })
    );
  }


  // =======================================================
  // TRAVELLER COUNTER
  // =======================================================
  const toggleBtn = document.getElementById("travellerToggle");
  const travellerBox = document.getElementById("travellerBox");
  const travellerText = document.getElementById("travellerText");

  if (toggleBtn && travellerBox) {
    toggleBtn.addEventListener("click", () => {
      travellerBox.classList.toggle("hidden");
    });
  }

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".traveller-wrapper")) {
      travellerBox?.classList.add("hidden");
    }
  });

  document.querySelectorAll(".counter-btn").forEach(btn => {

    btn.addEventListener("click", () => {

      const type = btn.dataset.type;
      const action = btn.dataset.action;

      if (type === "adult") {
        if (action === "plus") adults++;
        if (action === "minus" && adults > 1) adults--;
        document.getElementById("adultCount").innerText = adults;
      }

      if (type === "child") {
        if (action === "plus") children++;
        if (action === "minus" && children > 0) children--;
        document.getElementById("childCount").innerText = children;
      }

      if (type === "infant") {
        if (action === "plus") infants++;
        if (action === "minus" && infants > 0) infants--;
        document.getElementById("infantCount").innerText = infants;
      }

      const total = adults + children + infants;
      travellerText.innerText =
        total === 1 ? "1 Traveller" : `${total} Travellers`;
    });
  });

});


























