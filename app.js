// Average Australian fuel prices in cents per litre (2025 estimates)
const FUEL_PRICES = {
    unleaded91: { label: 'Unleaded 91', price: 193 },
    premium95: { label: 'Premium 95', price: 208 },
    premium98: { label: 'Premium 98', price: 222 },
    diesel: { label: 'Diesel', price: 197 },
    lpg: { label: 'LPG', price: 98 },
    e10: { label: 'E10', price: 189 }
};

// DOM elements
const fuelTypeEl = document.getElementById('fuel-type');
const distanceEl = document.getElementById('distance');
const consumptionEl = document.getElementById('consumption');
const fuelPriceEl = document.getElementById('fuel-price');
const tripTypeEl = document.getElementById('trip-type');
const fuelForm = document.getElementById('fuel-form');

const resultsEl = document.getElementById('results');
const resultDistance = document.getElementById('result-distance');
const resultFuel = document.getElementById('result-fuel');
const resultCost = document.getElementById('result-cost');
const resultCpk = document.getElementById('result-cpk');

const commuteDaysEl = document.getElementById('commute-days');
const btnCommute = document.getElementById('btn-commute');
const commuteResults = document.getElementById('commute-results');
const commuteWeekly = document.getElementById('commute-weekly');
const commuteMonthly = document.getElementById('commute-monthly');
const commuteAnnual = document.getElementById('commute-annual');

const comparisonWrapper = document.getElementById('comparison-table-wrapper');
const comparisonBody = document.getElementById('comparison-body');

// State
let lastCalc = null;

// Set default fuel price when fuel type changes
fuelTypeEl.addEventListener('change', function () {
    const selected = FUEL_PRICES[this.value];
    if (selected) {
        fuelPriceEl.value = selected.price;
    }
});

// Set initial default price
fuelPriceEl.value = FUEL_PRICES[fuelTypeEl.value].price;

// Core calculation: fuel cost
function calculateFuel(distanceKm, consumptionPer100, priceCentsPerLitre) {
    const litresNeeded = (distanceKm / 100) * consumptionPer100;
    const costDollars = litresNeeded * (priceCentsPerLitre / 100);
    const costPerKm = distanceKm > 0 ? costDollars / distanceKm : 0;
    return { litresNeeded, costDollars, costPerKm };
}

// Main form submission
fuelForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const distance = parseFloat(distanceEl.value);
    const consumption = parseFloat(consumptionEl.value);
    const price = parseFloat(fuelPriceEl.value);
    const isReturn = tripTypeEl.value === 'return';

    if (!distance || !consumption || !price || distance <= 0 || consumption <= 0 || price <= 0) {
        return;
    }

    const totalDistance = isReturn ? distance * 2 : distance;
    const result = calculateFuel(totalDistance, consumption, price);

    resultDistance.textContent = totalDistance.toFixed(1) + ' km';
    resultFuel.textContent = result.litresNeeded.toFixed(2) + ' L';
    resultCost.textContent = '$' + result.costDollars.toFixed(2);
    resultCpk.textContent = '$' + result.costPerKm.toFixed(4);

    resultsEl.classList.remove('hidden');

    // Store for commute calculation
    lastCalc = {
        totalDistance,
        consumption,
        price,
        costPerTrip: result.costDollars
    };

    // Enable commute button
    btnCommute.disabled = false;

    // Build comparison table
    buildComparison(totalDistance, consumption);
});

// Commute calculation
btnCommute.addEventListener('click', function () {
    if (!lastCalc) return;

    const days = parseInt(commuteDaysEl.value, 10);
    if (!days || days < 1 || days > 7) return;

    const weekly = lastCalc.costPerTrip * days;
    const monthly = weekly * 4.33; // average weeks per month
    const annual = weekly * 52;

    commuteWeekly.textContent = '$' + weekly.toFixed(2);
    commuteMonthly.textContent = '$' + monthly.toFixed(2);
    commuteAnnual.textContent = '$' + annual.toFixed(2);

    commuteResults.classList.remove('hidden');
});

// Fuel type comparison table
function buildComparison(totalDistance, consumption) {
    comparisonBody.innerHTML = '';

    const rows = [];

    for (const [key, fuel] of Object.entries(FUEL_PRICES)) {
        const result = calculateFuel(totalDistance, consumption, fuel.price);
        rows.push({
            label: fuel.label,
            price: fuel.price,
            litres: result.litresNeeded,
            cost: result.costDollars
        });
    }

    // Find cheapest
    const minCost = Math.min(...rows.map(r => r.cost));

    rows.forEach(row => {
        const tr = document.createElement('tr');
        if (row.cost === minCost) {
            tr.classList.add('cheapest');
        }
        tr.innerHTML =
            '<td>' + row.label + '</td>' +
            '<td>' + row.price.toFixed(1) + '</td>' +
            '<td>' + row.litres.toFixed(2) + '</td>' +
            '<td>$' + row.cost.toFixed(2) + '</td>';
        comparisonBody.appendChild(tr);
    });

    comparisonWrapper.classList.remove('hidden');
}
