const display = document.getElementById("display");
const expression = document.getElementById("expression");
const buttons = document.querySelectorAll(".btn");

let currentValue = "0";
let previousValue = null;
let operator = null;
let waitingForSecondOperand = false;

function updateDisplay() {
  display.textContent = currentValue;
}

function updateExpression() {
  if (previousValue === null) {
    expression.textContent = "";
    return;
  }

  const currentSymbol = operator ? getOperatorSymbol(operator) : "";
  expression.textContent =
    `${formatNumber(previousValue)} ${currentSymbol}`.trim();
}

function formatNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return "Error";
  }

  return Number.parseFloat(number.toFixed(10)).toString();
}

function getOperatorSymbol(nextOperator) {
  const symbolMap = {
    "+": "+",
    "−": "−",
    "×": "×",
    "÷": "÷",
  };

  return symbolMap[nextOperator] || "";
}

function clearCalculator() {
  currentValue = "0";
  previousValue = null;
  operator = null;
  waitingForSecondOperand = false;
  updateDisplay();
  updateExpression();
}

function appendDigit(digit) {
  if (currentValue === "Error") {
    currentValue = digit;
    waitingForSecondOperand = false;
    updateDisplay();
    updateExpression();
    return;
  }

  if (waitingForSecondOperand) {
    currentValue = digit;
    waitingForSecondOperand = false;
  } else if (currentValue === "0") {
    currentValue = digit;
  } else {
    currentValue += digit;
  }

  updateDisplay();
}

function appendDecimal() {
  if (currentValue === "Error") {
    currentValue = "0.";
    waitingForSecondOperand = false;
    updateDisplay();
    return;
  }

  if (waitingForSecondOperand) {
    currentValue = "0.";
    waitingForSecondOperand = false;
  } else if (!currentValue.includes(".")) {
    currentValue += ".";
  }

  updateDisplay();
}

function backspace() {
  if (currentValue === "Error") {
    currentValue = "0";
    updateDisplay();
    return;
  }

  if (waitingForSecondOperand) {
    currentValue = previousValue === null ? "0" : String(previousValue);
    waitingForSecondOperand = false;
    updateDisplay();
    return;
  }

  if (currentValue.length <= 1) {
    currentValue = "0";
  } else {
    currentValue = currentValue.slice(0, -1);
  }

  updateDisplay();
}

function calculate(first, second, nextOperator) {
  const left = Number(first);
  const right = Number(second);

  if (nextOperator === "+") {
    return left + right;
  }

  if (nextOperator === "−") {
    return left - right;
  }

  if (nextOperator === "×") {
    return left * right;
  }

  if (nextOperator === "÷") {
    if (right === 0) {
      return "Error";
    }
    return left / right;
  }

  return second;
}

function handleOperator(nextOperator) {
  if (currentValue === "Error") {
    return;
  }

  const inputValue = currentValue;

  if (previousValue === null) {
    previousValue = Number(inputValue);
  } else if (operator && !waitingForSecondOperand) {
    const result = calculate(previousValue, inputValue, operator);
    currentValue = formatNumber(result);
    previousValue = Number(currentValue);
  }

  operator = nextOperator;
  waitingForSecondOperand = true;
  updateExpression();
  updateDisplay();
}

function handleEquals() {
  if (operator === null || previousValue === null || currentValue === "Error") {
    return;
  }

  const result = calculate(previousValue, currentValue, operator);
  currentValue = formatNumber(result);
  previousValue = null;
  operator = null;
  waitingForSecondOperand = false;
  updateExpression();
  updateDisplay();
}

function handlePercent() {
  if (currentValue === "Error") {
    return;
  }

  const numericValue = Number(currentValue) / 100;
  currentValue = formatNumber(numericValue);
  updateDisplay();
}

function handleButtonPress(button) {
  const action = button.dataset.action;

  if (action === "number") {
    appendDigit(button.dataset.value);
    return;
  }

  if (action === "decimal") {
    appendDecimal();
    return;
  }

  if (action === "operator") {
    handleOperator(button.dataset.operator);
    return;
  }

  if (action === "clear") {
    clearCalculator();
    return;
  }

  if (action === "backspace") {
    backspace();
    return;
  }

  if (action === "percent") {
    handlePercent();
    return;
  }

  if (action === "equals") {
    handleEquals();
  }
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    button.classList.add("pressed");
    window.setTimeout(() => button.classList.remove("pressed"), 120);
    handleButtonPress(button);
  });
});

function handleKeyboardInput(event) {
  const { key } = event;
  const allowedKeys = [
    "0",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    ".",
    "+",
    "-",
    "*",
    "/",
    "Enter",
    "Backspace",
    "Escape",
  ];

  if (!allowedKeys.includes(key)) {
    return;
  }

  event.preventDefault();

  if (key === "Escape") {
    clearCalculator();
    return;
  }

  if (key === "Backspace") {
    backspace();
    return;
  }

  if (key === "Enter") {
    handleEquals();
    return;
  }

  if (key === ".") {
    appendDecimal();
    return;
  }

  if (key === "+") {
    handleOperator("+");
    return;
  }

  if (key === "-") {
    handleOperator("−");
    return;
  }

  if (key === "*") {
    handleOperator("×");
    return;
  }

  if (key === "/") {
    handleOperator("÷");
    return;
  }

  appendDigit(key);
}

window.addEventListener("keydown", handleKeyboardInput);

clearCalculator();
