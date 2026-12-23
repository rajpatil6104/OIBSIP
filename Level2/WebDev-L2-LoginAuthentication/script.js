const loginTab = document.getElementById('login-tab');
const registerTab = document.getElementById('register-tab');
const nameField = document.getElementById('name-field');
const form = document.getElementById('auth-form');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const message = document.getElementById('message');
const submitButton = document.getElementById('submit-button');
const authView = document.getElementById('auth-view');
const dashboardView = document.getElementById('dashboard-view');

let mode = 'login';

function getUsers() {
  return JSON.parse(localStorage.getItem('oibsip-users') || '[]');
}

function saveUsers(users) {
  localStorage.setItem('oibsip-users', JSON.stringify(users));
}

// Simple demo hash so the plain password is not stored as typed.
// This is NOT secure enough for a real application; real apps must
// hash passwords on a server with a strong algorithm such as bcrypt.
function demoHash(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  }
  return 'demo-' + Math.abs(hash);
}

function setMode(nextMode) {
  mode = nextMode;
  loginTab.classList.toggle('active', mode === 'login');
  registerTab.classList.toggle('active', mode === 'register');
  nameField.classList.toggle('hidden', mode === 'login');
  document.getElementById('title').textContent = mode === 'login' ? 'Welcome Back' : 'Create Account';
  document.getElementById('subtitle').textContent = mode === 'login' ? 'Login to your account' : 'Register a new account';
  submitButton.textContent = mode === 'login' ? 'Login' : 'Register';
  message.textContent = '';
}

function showDashboard(user) {
  authView.classList.add('hidden');
  dashboardView.classList.remove('hidden');
  document.getElementById('title').textContent = 'Dashboard';
  document.getElementById('subtitle').textContent = 'Login authentication successful';
  document.getElementById('avatar').textContent = user.name.charAt(0).toUpperCase();
  document.getElementById('welcome').textContent = 'Welcome, ' + user.name + '!';
  document.getElementById('dashboard-email').textContent = user.email;
  sessionStorage.setItem('oibsip-session', user.email);
}

function showMessage(text, success = false) {
  message.textContent = text;
  message.classList.toggle('success-text', success);
}

loginTab.addEventListener('click', () => setMode('login'));
registerTab.addEventListener('click', () => setMode('register'));

document.getElementById('toggle-password').addEventListener('click', (event) => {
  const showing = passwordInput.type === 'text';
  passwordInput.type = showing ? 'password' : 'text';
  event.target.textContent = showing ? 'Show' : 'Hide';
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  const users = getUsers();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showMessage('Please enter a valid email address.');
    return;
  }
  if (password.length < 6) {
    showMessage('Password must be at least 6 characters.');
    return;
  }

  if (mode === 'register') {
    if (!name) {
      showMessage('Please enter your full name.');
      return;
    }
    if (users.some((user) => user.email === email)) {
      showMessage('An account with this email already exists. Please login.');
      return;
    }
    const user = { name, email, passwordHash: demoHash(password) };
    users.push(user);
    saveUsers(users);
    showDashboard(user);
  } else {
    const user = users.find((item) => item.email === email);
    if (!user) {
      showMessage('No account found with this email. Please register first.');
      return;
    }
    if (user.passwordHash !== demoHash(password)) {
      showMessage('Incorrect password. Please try again.');
      return;
    }
    showDashboard(user);
  }
});

document.getElementById('logout').addEventListener('click', () => {
  sessionStorage.removeItem('oibsip-session');
  dashboardView.classList.add('hidden');
  authView.classList.remove('hidden');
  form.reset();
  setMode('login');
});

const sessionEmail = sessionStorage.getItem('oibsip-session');
if (sessionEmail) {
  const user = getUsers().find((item) => item.email === sessionEmail);
  if (user) showDashboard(user);
}
