/** @format */

const display = document.getElementById("display");
let expression = "";
let bracketOpen = false;

function updateDisplay() {
  display.textContent = expression || "0";
}

function safeEvaluate(expr) {
  const allowed = /^[0-9+\-*/%.()\s]+$/;
  if (!allowed.test(expr)) {
    throw new Error("Invalid characters in expression");
  }
  // Prevent accidental leading zeros from being interpreted oddly
  const normalized = expr.replace(/\s+/g, "");
  if (/\/0(?![0-9.])/.test(normalized)) {
    return "Error";
  }
  return Function(`"use strict"; return (${normalized})`)();
}

function appendValue(value) {
  expression += value;
  updateDisplay();
}

function handleButtonClick(event) {
  const button = event.target.closest("button");
  if (!button) return;

  const value = button.dataset.value;
  const action = button.dataset.action;

  if (action === "clear") {
    expression = "";
    bracketOpen = false;
    updateDisplay();
    return;
  }

  if (action === "delete") {
    expression = expression.slice(0, -1);
    updateDisplay();
    return;
  }

  if (action === "percent") {
    try {
      const result = safeEvaluate(expression);
      expression = String(result / 100);
      updateDisplay();
    } catch {
      display.textContent = "Error";
    }
    return;
  }

  if (action === "bracket") {
    expression += bracketOpen ? ")" : "(";
    bracketOpen = !bracketOpen;
    updateDisplay();
    return;
  }

  if (action === "calculate") {
    try {
      const result = safeEvaluate(expression);
      expression = String(result);
      updateDisplay();
    } catch {
      display.textContent = "Error";
      expression = "";
    }
    return;
  }

  if (value) {
    appendValue(value);
  }
}

function handleKeydown(event) {
  if (event.key === "Enter") {
    event.preventDefault();
    document.querySelector('[data-action="calculate"]').click();
    return;
  }

  if (event.key === "Backspace") {
    document.querySelector('[data-action="delete"]').click();
    return;
  }

  if (event.key === "Escape") {
    document.querySelector('[data-action="clear"]').click();
    return;
  }

  if (/^[0-9+\-*/%.() ]$/.test(event.key)) {
    appendValue(event.key);
  }
}

document.querySelector(".buttons").addEventListener("click", handleButtonClick);
window.addEventListener("keydown", handleKeydown);
updateDisplay();
