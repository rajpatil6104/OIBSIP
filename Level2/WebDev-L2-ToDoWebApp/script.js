const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const error = document.getElementById('error');
const summary = document.getElementById('summary');
const empty = document.getElementById('empty');

let tasks = JSON.parse(localStorage.getItem('oibsip-tasks') || '[]');
let filter = 'all';

function save() {
  localStorage.setItem('oibsip-tasks', JSON.stringify(tasks));
}

function visibleTasks() {
  if (filter === 'pending') return tasks.filter((task) => !task.completed);
  if (filter === 'completed') return tasks.filter((task) => task.completed);
  return tasks;
}

function render() {
  list.innerHTML = '';
  const shown = visibleTasks();

  shown.forEach((task) => {
    const item = document.createElement('li');
    item.className = 'task' + (task.completed ? ' completed' : '');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => {
      task.completed = checkbox.checked;
      save();
      render();
    });

    const text = document.createElement('span');
    text.textContent = task.text;

    const edit = document.createElement('button');
    edit.className = 'edit';
    edit.textContent = 'Edit';
    edit.addEventListener('click', () => {
      const updated = prompt('Edit task:', task.text);
      if (updated && updated.trim()) {
        task.text = updated.trim();
        save();
        render();
      }
    });

    const remove = document.createElement('button');
    remove.className = 'delete';
    remove.textContent = 'Delete';
    remove.addEventListener('click', () => {
      tasks = tasks.filter((itemTask) => itemTask.id !== task.id);
      save();
      render();
    });

    item.append(checkbox, text, edit, remove);
    list.appendChild(item);
  });

  const completed = tasks.filter((task) => task.completed).length;
  summary.textContent = tasks.length + ' task(s) total · ' + completed + ' completed · ' + (tasks.length - completed) + ' pending';
  empty.style.display = shown.length ? 'none' : 'block';
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    error.textContent = 'Please enter a task.';
    return;
  }
  error.textContent = '';
  tasks.unshift({ id: Date.now(), text, completed: false });
  input.value = '';
  save();
  render();
});

document.querySelectorAll('.filter').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    filter = button.dataset.filter;
    render();
  });
});

document.getElementById('clear-completed').addEventListener('click', () => {
  tasks = tasks.filter((task) => !task.completed);
  save();
  render();
});

render();
