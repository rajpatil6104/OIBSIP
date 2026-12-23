const screen = document.getElementById('screen');
const history = document.getElementById('history');
let expression = '';
let justCalculated = false;

function render() {
  screen.textContent = expression || '0';
}

function append(value) {
  if (justCalculated && /[0-9.]/.test(value)) expression = '';
  justCalculated = false;
  const last = expression.slice(-1);
  if ('+-*/%'.includes(value) && '+-*/%'.includes(last)) {
    expression = expression.slice(0, -1) + value;
  } else if (value === '.') {
    const currentNumber = expression.split(/[+\-*/%]/).pop();
    if (!currentNumber.includes('.')) expression += value;
  } else {
    expression += value;
  }
  render();
}

function calculate() {
  if (!expression) return;
  try {
    if (!/^[0-9+\-*/%.() ]+$/.test(expression)) throw new Error('Invalid input');
    const result = Function('"use strict"; return (' + expression + ')')();
    if (!Number.isFinite(result)) throw new Error('Cannot divide by zero');
    history.textContent = expression.replace(/\*/g, '×').replace(/\//g, '÷') + ' =';
    expression = String(Math.round(result * 1e10) / 1e10);
    justCalculated = true;
  } catch (error) {
    history.textContent = error.message;
    expression = '';
  }
  render();
}

function clearAll() {
  expression = '';
  history.textContent = '';
  justCalculated = false;
  render();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  render();
}

function toggleSign() {
  if (!expression) return;
  expression = expression.startsWith('-') ? expression.slice(1) : '-' + expression;
  render();
}

document.querySelectorAll('.key').forEach((button) => {
  button.addEventListener('click', () => {
    const { value, action } = button.dataset;
    if (value) append(value);
    if (action === 'clear') clearAll();
    if (action === 'delete') deleteLast();
    if (action === 'equals') calculate();
    if (action === 'sign') toggleSign();
  });
});

document.addEventListener('keydown', (event) => {
  if (/^[0-9+\-*/%.]$/.test(event.key)) append(event.key);
  else if (event.key === 'Enter' || event.key === '=') calculate();
  else if (event.key === 'Backspace') deleteLast();
  else if (event.key === 'Escape') clearAll();
});

render();
