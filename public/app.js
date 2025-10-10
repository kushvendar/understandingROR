// public/app.js
const BASE = ''; // same-origin with Rails API
const HJSON = { 'Content-Type': 'application/json' };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

const ui = {
  rows: $('#rows'),
  empty: $('#empty'),
  count: $('#count'),
  listErr: $('#list-error'),
  createErr: $('#create-error'),
  editErr: $('#edit-error'),
  loader: $('#loader'),
  toast: $('#toast'),
  modal: $('#modal'),
  editForm: $('#edit-form'),
  createForm: $('#create-form'),
  q: $('#q'),
};

function loading(on) {
  ui.loader.classList.toggle('active', !!on);
  if (on) return;
  // allow a moment so it feels smooth
  setTimeout(() => ui.loader.classList.remove('active'), 250);
}

function toast(msg, kind = 'ok') {
  ui.toast.textContent = msg;
  ui.toast.className = `toast ${kind}`;
  ui.toast.classList.remove('hidden');
  setTimeout(() => ui.toast.classList.add('hidden'), 2500);
}

async function api(path, opts = {}) {
  loading(true);
  try {
    const res = await fetch(`${BASE}${path}`, { headers: HJSON, ...opts });
    const text = await res.text();
    let body = null;
    try { body = text ? JSON.parse(text) : null; } catch { body = text; }
    if (!res.ok) throw { status: res.status, body };
    return body;
  } finally {
    loading(false);
  }
}

function rowHTML(t) {
  const done = t.done ? 'ok' : 'no';
  const due = t.due_on ?? '';
  return `
    <tr data-id="${t.id}">
      <td>#${t.id}</td>
      <td>${escapeHtml(t.title ?? '')}</td>
      <td><span class="badge ${done}">${t.done ? 'Yes' : 'No'}</span></td>
      <td>${due}</td>
      <td>
        <button class="btn icon toggle" title="Toggle done">✓</button>
        <button class="btn icon edit" title="Edit">✎</button>
        <button class="btn icon warn del" title="Delete">🗑</button>
      </td>
    </tr>
  `;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

let allTodos = [];

function render(list) {
  const q = ui.q.value.trim().toLowerCase();
  const filtered = q ? list.filter(t => (t.title ?? '').toLowerCase().includes(q)) : list;
  ui.rows.innerHTML = filtered.map(rowHTML).join('');
  ui.count.textContent = filtered.length;
  ui.empty.classList.toggle('hidden', filtered.length > 0);
}

async function load() {
  ui.listErr.textContent = '';
  try {
    allTodos = await api('/todos');
    render(allTodos);
  } catch (e) {
    ui.listErr.textContent = `List error: ${e.status} ${JSON.stringify(e.body)}`;
  }
}

$('#reload').addEventListener('click', load);
ui.q.addEventListener('input', () => render(allTodos));

ui.createForm.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  ui.createErr.textContent = '';
  const f = ev.target;
  const payload = {
    todo: {
      title: f.title.value,
      description: f.description.value,
      due_on: f.due_on.value || null,
      done: f.done.checked,
    }
  };
  try {
    await api('/todos', { method: 'POST', body: JSON.stringify(payload) });
    f.reset();
    toast('Created todo');
    await load();
  } catch (e) {
    ui.createErr.textContent = `Create error: ${e.status} ${JSON.stringify(e.body)}`;
    toast('Create failed', 'err');
  }
});

function openModal(todo) {
  ui.modal.classList.remove('hidden');
  ui.modal.setAttribute('aria-hidden', 'false');
  ui.editErr.textContent = '';
  ui.editForm.id.value = todo.id;
  ui.editForm.title.value = todo.title ?? '';
  ui.editForm.description.value = todo.description ?? '';
  ui.editForm.due_on.value = todo.due_on ?? '';
  ui.editForm.done.checked = !!todo.done;
}

function closeModal() {
  ui.modal.classList.add('hidden');
  ui.modal.setAttribute('aria-hidden', 'true');
}

$('#close-modal').addEventListener('click', closeModal);
$('#cancel-edit').addEventListener('click', closeModal);

ui.editForm.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const id = ui.editForm.id.value;
  const payload = {
    todo: {
      title: ui.editForm.title.value,
      description: ui.editForm.description.value,
      due_on: ui.editForm.due_on.value || null,
      done: ui.editForm.done.checked,
    }
  };
  try {
    await api(`/todos/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
    toast('Saved changes');
    closeModal();
    await load();
  } catch (e) {
    ui.editErr.textContent = `Update error: ${e.status} ${JSON.stringify(e.body)}`;
    toast('Update failed', 'err');
  }
});

ui.rows.addEventListener('click', async (ev) => {
  const tr = ev.target.closest('tr');
  if (!tr) return;
  const id = tr.getAttribute('data-id');
  if (ev.target.classList.contains('toggle')) {
    const todo = allTodos.find(x => String(x.id) === String(id));
    if (!todo) return;
    try {
      await api(`/todos/${id}`, { method: 'PATCH', body: JSON.stringify({ todo: { done: !todo.done } }) });
      toast('Toggled done');
      await load();
    } catch (e) {
      toast('Toggle failed', 'err');
    }
  }
  if (ev.target.classList.contains('edit')) {
    const todo = allTodos.find(x => String(x.id) === String(id));
    if (todo) openModal(todo);
  }
  if (ev.target.classList.contains('del')) {
    if (!confirm('Delete this todo?')) return;
    try {
      await api(`/todos/${id}`, { method: 'DELETE' });
      toast('Deleted');
      await load();
    } catch (e) {
      toast('Delete failed', 'err');
    }
  }
});

$('#theme').addEventListener('click', () => {
  const html = document.documentElement;
  const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  html.setAttribute('data-theme', next);
});

load();
