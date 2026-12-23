"use strict";

const form = document.querySelector("#converter-form");
const temperatureInput = document.querySelector("#temperature");
const errorMessage = document.querySelector("#error-message");
const clearButton = document.querySelector("#clear-button");
const resultCelsius = document.querySelector("#result-celsius");
const resultFahrenheit = document.querySelector("#result-fahrenheit");
const resultKelvin = document.querySelector("#result-kelvin");
const resultNote = document.querySelector("#result-note");

const ABSOLUTE_ZERO = {
  celsius: -273.15,
  fahrenheit: -459.67,
  kelvin: 0,
};

const UNIT_LABELS = {
  celsius: "°C",
  fahrenheit: "°F",
  kelvin: "K",
};

function formatNumber(value) {
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

function toCelsius(value, unit) {
  if (unit === "fahrenheit") {
    return (value - 32) * (5 / 9);
  }

  if (unit === "kelvin") {
    return value - 273.15;
  }

  return value;
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.add("visible");
  temperatureInput.setAttribute("aria-invalid", "true");
  temperatureInput.focus();
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.classList.remove("visible");
  temperatureInput.removeAttribute("aria-invalid");
}

function resetResults() {
  resultCelsius.textContent = "— °C";
  resultFahrenheit.textContent = "— °F";
  resultKelvin.textContent = "— K";
  resultNote.textContent = "Enter a value, choose its unit and press Convert.";
}

function convertTemperature(event) {
  event.preventDefault();
  clearError();

  const rawValue = temperatureInput.value.trim();
  const selectedUnit = document.querySelector('input[name="unit"]:checked').value;

  if (rawValue === "") {
    resetResults();
    showError("Please enter a temperature value.");
    return;
  }

  const value = Number(rawValue);

  if (!Number.isFinite(value)) {
    resetResults();
    showError("Please enter a valid number, for example 37 or -10.5.");
    return;
  }

  if (value < ABSOLUTE_ZERO[selectedUnit]) {
    resetResults();
    showError(
      `That temperature is below absolute zero. The minimum possible value is ${formatNumber(ABSOLUTE_ZERO[selectedUnit])} ${UNIT_LABELS[selectedUnit]}.`
    );
    return;
  }

  const celsius = toCelsius(value, selectedUnit);
  const fahrenheit = celsius * (9 / 5) + 32;
  const kelvin = celsius + 273.15;

  resultCelsius.textContent = `${formatNumber(celsius)} °C`;
  resultFahrenheit.textContent = `${formatNumber(fahrenheit)} °F`;
  resultKelvin.textContent = `${formatNumber(kelvin)} K`;
  resultNote.textContent = `${formatNumber(value)} ${UNIT_LABELS[selectedUnit]} converted to all three temperature scales.`;
}

form.addEventListener("submit", convertTemperature);

clearButton.addEventListener("click", () => {
  form.reset();
  clearError();
  resetResults();
  temperatureInput.focus();
});

temperatureInput.addEventListener("input", clearError);
