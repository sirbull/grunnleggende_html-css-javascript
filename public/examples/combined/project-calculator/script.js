const result = document.querySelector('#result');
const expression = document.querySelector('#expression');
const message = document.querySelector('#message');
const buttons = document.querySelectorAll('.keys button');
const operatorButtons = document.querySelectorAll('[data-operator]');

// Keep text while typing; use numbers when calculating.
let input = '0';
let storedNumber = null;
let operator = null;
let waitingForNumber = false;
let expressionText = '';
let hasError = false;

function formatNumber(value) {
  return String(value).replace('.', ',');
}

function formatOperator(symbol) {
  if (symbol === '*') {
    return '×';
  } else if (symbol === '/') {
    return '÷';
  } else if (symbol === '-') {
    return '−';
  } else {
    return '+';
  }
}

function updateDisplay() {
  if (hasError) {
    result.textContent = 'Error';
  } else {
    result.textContent = formatNumber(input);
  }
  expression.textContent = expressionText;
  updateOperatorButtons();
}

function updateOperatorButtons() {
  for (let index = 0; index < operatorButtons.length; index = index + 1) {
    const button = operatorButtons[index];
    if (button.dataset.operator === operator) {
      button.setAttribute('aria-pressed', 'true');
    } else {
      button.setAttribute('aria-pressed', 'false');
    }
  }
}

function clearCalculator() {
  input = '0';
  storedNumber = null;
  operator = null;
  waitingForNumber = false;
  expressionText = '';
  hasError = false;
  message.textContent = '';
}

function prepareInput() {
  if (hasError) {
    clearCalculator();
  }
  if (waitingForNumber) {
    input = '0';
    waitingForNumber = false;
    if (operator === null) {
      expressionText = '';
    }
  }
}

function enterDigit(digit) {
  prepareInput();
  if (input === '0') {
    input = digit;
  } else if (input === '-0') {
    input = '-' + digit;
  } else {
    input = input + digit;
  }
}

function enterDecimal() {
  prepareInput();
  if (!input.includes('.')) {
    input = input + '.';
  }
}

function calculate(leftNumber, symbol, rightNumber) {
  if (symbol === '+') {
    return leftNumber + rightNumber;
  } else if (symbol === '-') {
    return leftNumber - rightNumber;
  } else if (symbol === '*') {
    return leftNumber * rightNumber;
  } else if (symbol === '/' && rightNumber !== 0) {
    return leftNumber / rightNumber;
  } else {
    return NaN;
  }
}

function storeResult(number) {
  if (!Number.isFinite(number)) {
    clearCalculator();
    hasError = true;
    message.textContent = 'Cannot divide by zero or display this number. Enter a new number.';
    return false;
  }
  // Round floating-point noise, such as 0.30000000000000004.
  const rounded = number.toPrecision(12);
  const cleanNumber = Number(rounded);
  input = String(cleanNumber);
  return true;
}

function chooseOperator(nextOperator) {
  if (hasError) {
    return;
  }
  const number = Number(input);
  if (operator !== null && !waitingForNumber) {
    const answer = calculate(storedNumber, operator, number);
    const isValid = storeResult(answer);
    if (!isValid) {
      return;
    }
  }
  storedNumber = Number(input);
  operator = nextOperator;
  waitingForNumber = true;
  expressionText = formatNumber(input) + ' ' + formatOperator(operator);
}

function calculateResult() {
  // Wait until both numbers and an operator have been entered.
  if (hasError || operator === null || waitingForNumber) {
    return;
  }
  const rightNumber = Number(input);
  const text = formatNumber(storedNumber) + ' ' + formatOperator(operator) + ' ' + formatNumber(input) + ' =';
  const answer = calculate(storedNumber, operator, rightNumber);
  const isValid = storeResult(answer);
  if (!isValid) {
    return;
  }
  expressionText = text;
  storedNumber = null;
  operator = null;
  waitingForNumber = true;
}

function deleteDigit() {
  if (hasError) {
    clearCalculator();
    return;
  }
  // Only edit a number while it is being entered.
  if (waitingForNumber) {
    return;
  }
  input = input.slice(0, -1);
  if (input === '' || input === '-') {
    input = '0';
  }
}

function changeSign() {
  if (hasError) {
    return;
  }
  if (waitingForNumber && operator !== null) {
    input = '-0';
    waitingForNumber = false;
    return;
  }
  if (waitingForNumber) {
    expressionText = '';
  }
  if (input.startsWith('-')) {
    input = input.slice(1);
  } else {
    input = '-' + input;
  }
  waitingForNumber = false;
}

function percent() {
  if (hasError || (waitingForNumber && operator !== null)) {
    return;
  }
  const number = Number(input);
  const answer = number / 100;
  const isValid = storeResult(answer);
  if (isValid) {
    if (operator === null) {
      expressionText = '';
    }
    waitingForNumber = false;
  }
}

function handleControl(action) {
  if (action === 'decimal') {
    enterDecimal();
  } else if (action === 'calculate') {
    calculateResult();
  } else if (action === 'clear') {
    clearCalculator();
  } else if (action === 'backspace') {
    deleteDigit();
  } else if (action === 'sign') {
    changeSign();
  } else if (action === 'percent') {
    percent();
  }
}

function handleAction(action, value) {
  if (action === 'digit') {
    enterDigit(value);
  } else if (action === 'operator') {
    chooseOperator(value);
  } else {
    handleControl(action);
  }
  updateDisplay();
}

function handleClick(event) {
  // currentTarget is the button that owns this listener.
  const button = event.currentTarget;
  if (button.dataset.digit !== undefined) {
    handleAction('digit', button.dataset.digit);
  } else if (button.dataset.operator !== undefined) {
    handleAction('operator', button.dataset.operator);
  } else {
    handleAction(button.dataset.action);
  }
}

for (let index = 0; index < buttons.length; index = index + 1) {
  buttons[index].addEventListener('click', handleClick);
}
