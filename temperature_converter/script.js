const form = document.querySelector("#converter-form");
const temperatureInput = document.querySelector("#temperature");
const unitSelect = document.querySelector("#unit");
const errorMessage = document.querySelector("#input-error");
const resultC = document.querySelector("#result-c");
const resultF = document.querySelector("#result-f");
const resultK = document.querySelector("#result-k");
const resultNote = document.querySelector("#result-note");

const format = (value) => {
  // Avoid showing floating-point noise while keeping useful decimal precision.
  const rounded = Math.abs(value) < 1e-10 ? 0 : Number(value.toFixed(4));
  return rounded.toLocaleString("en-US", { maximumFractionDigits: 4 });
};

function showError(message) {
  errorMessage.textContent = message;
  resultNote.textContent = "Correct the value above to convert again.";
}

function clearResults() {
  resultC.innerHTML = '—<span> °C</span>';
  resultF.innerHTML = '—<span> °F</span>';
  resultK.innerHTML = '—<span> K</span>';
}

function convertTemperature(value, unit) {
  let celsius;

  // First convert the input to Celsius. Then calculate the other units.
  if (unit === "C") celsius = value;
  else if (unit === "F") celsius = (value - 32) * 5 / 9;
  else celsius = value - 273.15;

  return {
    celsius,
    fahrenheit: (celsius * 9 / 5) + 32,
    kelvin: celsius + 273.15
  };
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  errorMessage.textContent = "";

  const rawValue = temperatureInput.value.trim();
  if (rawValue === "") {
    clearResults();
    showError("Please enter a temperature value.");
    temperatureInput.focus();
    return;
  }

  const value = Number(rawValue);
  if (!Number.isFinite(value) || !temperatureInput.validity.valid) {
    clearResults();
    showError("Please enter a valid numeric temperature.");
    temperatureInput.focus();
    return;
  }

  const unit = unitSelect.value;
  const absoluteZeroLimit = unit === "C" ? -273.15 : unit === "F" ? -459.67 : 0;

  if (value < absoluteZeroLimit - 1e-10) {
    clearResults();
    const unitLabel = unit === "C" ? "°C" : unit === "F" ? "°F" : "K";
    showError(`That value is below absolute zero. The minimum is ${absoluteZeroLimit} ${unitLabel}.`);
    return;
  }

  const result = convertTemperature(value, unit);
  // Tiny negative Kelvin values can occur due to floating-point rounding at absolute zero.
  const kelvin = Math.max(0, result.kelvin);

  resultC.innerHTML = `${format(result.celsius)}<span> °C</span>`;
  resultF.innerHTML = `${format(result.fahrenheit)}<span> °F</span>`;
  resultK.innerHTML = `${format(kelvin)}<span> K</span>`;
  resultNote.textContent = `Converted from ${format(value)} ${unit === "C" ? "°C" : unit === "F" ? "°F" : "K"}.`;
});

// Clear an old validation message as soon as the user edits the value.
temperatureInput.addEventListener("input", () => {
  if (errorMessage.textContent) errorMessage.textContent = "";
});
