const seedTasks = [
  { id: 1, title: 'Finalizar wireframes da página inicial', project: 'Website', priority: 'high', dueDate: 'Hoje', done: false },
  { id: 2, title: 'Revisar conteúdo da newsletter', project: 'Marketing', priority: 'medium', dueDate: 'Amanhã', done: false },
  { id: 3, title: 'Planejar sprint da próxima semana', project: 'Planejamento', priority: 'low', dueDate: '26 Ago', done: false },
  { id: 4, title: 'Enviar relatório mensal', project: 'Marketing', priority: 'medium', dueDate: 'Concluída', done: true }
];

let tasks = JSON.parse(localStorage.getItem('taskflow-tasks')) || seedTasks;
let currentFilter = 'all';

const elements = {
  list: document.querySelector('#taskList'), empty: document.querySelector('#emptyState'), search: document.querySelector('#searchInput'),
  modal: document.querySelector('#taskModal'), form: document.querySelector('#taskForm'), title: document.querySelector('#titleInput')
};

function saveTasks() { localStorage.setItem('taskflow-tasks', JSON.stringify(tasks)); }
function projectClass(project) { return project === 'Marketing' ? 'orange' : project === 'Planejamento' ? 'green' : 'blue'; }
function priorityLabel(priority) { return priority === 'high' ? 'Alta' : priority === 'low' ? 'Baixa' : 'Média'; }
function visibleTasks() {
  const searchTerm = elements.search.value.toLowerCase().trim();
  return tasks.filter(task => {
    const matchesFilter = currentFilter === 'all' || (currentFilter === 'done' ? task.done : !task.done);
    return matchesFilter && `${task.title} ${task.project}`.toLowerCase().includes(searchTerm);
  });
}
function render() {
  const completed = tasks.filter(task => task.done).length;
  const active = tasks.length - completed;
  const high = tasks.filter(task => task.priority === 'high' && !task.done).length;
  const rate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  document.querySelector('#totalCount').textContent = tasks.length;
  document.querySelector('#doneCount').textContent = completed;
  document.querySelector('#highCount').textContent = high;
  document.querySelector('#completionRate').textContent = `${rate}%`;
  document.querySelector('#progressLabel').textContent = `${rate}%`;
  document.querySelector('#progressBar').style.width = `${rate}%`;
  document.querySelector('#allTabCount').textContent = tasks.length;
  document.querySelector('#activeTabCount').textContent = active;
  document.querySelector('#doneTabCount').textContent = completed;
  elements.list.innerHTML = visibleTasks().map(task => `
    <article class="task-row ${task.done ? 'done' : ''}">
      <button class="check" data-action="toggle" data-id="${task.id}" aria-label="${task.done ? 'Reabrir' : 'Concluir'} tarefa">${task.done ? '✓' : ''}</button>
      <div><p class="task-title">${escapeHtml(task.title)}</p><div class="task-meta"><span class="tag ${projectClass(task.project)}">${escapeHtml(task.project)}</span>${priorityLabel(task.priority)}</div></div>
      <div class="due ${task.priority === 'high' ? 'high' : ''}">${task.dueDate}<button class="delete" data-action="delete" data-id="${task.id}" aria-label="Excluir tarefa">×</button></div>
    </article>`).join('');
  elements.empty.hidden = visibleTasks().length !== 0;
}
function escapeHtml(text) { const div = document.createElement('div'); div.textContent = text; return div.innerHTML; }

document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(item => item.classList.remove('active'));
  tab.classList.add('active'); currentFilter = tab.dataset.filter; render();
}));
elements.search.addEventListener('input', render);
elements.list.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]'); if (!button) return;
  const task = tasks.find(item => item.id === Number(button.dataset.id));
  if (button.dataset.action === 'toggle') task.done = !task.done;
  if (button.dataset.action === 'delete') tasks = tasks.filter(item => item.id !== task.id);
  saveTasks(); render();
});
document.querySelector('#clearDone').addEventListener('click', () => { tasks = tasks.filter(task => !task.done); saveTasks(); render(); });
document.querySelector('#openModal').addEventListener('click', () => { elements.form.reset(); elements.modal.showModal(); elements.title.focus(); });
document.querySelector('#cancelModal').addEventListener('click', () => elements.modal.close());
elements.form.addEventListener('submit', event => {
  event.preventDefault(); const data = new FormData(elements.form);
  const rawDate = data.get('dueDate');
  tasks.unshift({ id: Date.now(), title: data.get('title').trim(), project: data.get('project'), priority: data.get('priority'), dueDate: rawDate ? new Date(`${rawDate}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '') : 'Sem prazo', done: false });
  saveTasks(); render(); elements.modal.close();
});
document.querySelector('#themeToggle').addEventListener('click', () => { document.body.classList.toggle('dark'); localStorage.setItem('taskflow-theme', document.body.classList.contains('dark') ? 'dark' : 'light'); });
if (localStorage.getItem('taskflow-theme') === 'dark') document.body.classList.add('dark');
let focusRunning = false;
document.querySelector('#focusButton').addEventListener('click', event => { focusRunning = !focusRunning; event.currentTarget.innerHTML = focusRunning ? '<span>Ⅱ</span> Pausar foco' : '<span>▶</span> Começar foco'; });
render();
