const API_BASE = '/api/students';

const form = document.getElementById('studentForm');
const formTitle = document.getElementById('form-title');
const saveBtn = document.getElementById('saveBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

const idInput = document.getElementById('studentId');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const courseInput = document.getElementById('course');
const feesPaidInput = document.getElementById('feesPaid');
const notesInput = document.getElementById('notes');

const searchInput = document.getElementById('searchInput');
const refreshBtn = document.getElementById('refreshBtn');
const tableBody = document.getElementById('studentsBody');
const toast = document.getElementById('toast');

function showToast(message, type = 'info') {
  toast.textContent = message;
  toast.style.display = 'block';
  toast.style.borderColor = type === 'error' ? '#ff6b6b' : type === 'success' ? '#3ad29f' : 'var(--border)';
  setTimeout(() => { toast.style.display = 'none'; }, 2200);
}

async function fetchStudents(query = '') {
  const url = query ? `${API_BASE}?q=${encodeURIComponent(query)}` : API_BASE;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch students');
  return res.json();
}

function renderStudents(students) {
  if (!students.length) {
    tableBody.innerHTML = `<tr><td colspan="7" class="muted">No records found.</td></tr>`;
    return;
  }
  tableBody.innerHTML = students.map(s => {
    const joined = new Date(s.joinedAt || s.createdAt).toLocaleDateString();
    return `
      <tr data-id="${s._id}">
        <td>${escapeHTML(s.name)}</td>
        <td>${escapeHTML(s.email)}</td>
        <td>${escapeHTML(s.phone)}</td>
        <td>${escapeHTML(s.course)}</td>
        <td>${s.feesPaid ? '✅' : '—'}</td>
        <td>${joined}</td>
        <td>
          <button class="btn outline" data-action="edit">Edit</button>
          <button class="btn danger ghost" data-action="delete">Delete</button>
        </td>
      </tr>
    `;
  }).join('');
}

function escapeHTML(str) {
  return (str ?? '').toString()
    .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replaceAll('"','&quot;').replaceAll("'",'&#039;');
}

async function load(query='') {
  try {
    const data = await fetchStudents(query);
    renderStudents(data);
  } catch (err) {
    console.error(err);
    showToast('Error loading students', 'error');
  }
}

async function createStudent(payload) {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Failed to create');
  return data;
}

async function updateStudent(id, payload) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Failed to update');
  return data;
}

async function deleteStudent(id) {
  const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to delete');
  }
}

function resetForm() {
  idInput.value = '';
  form.reset();
  feesPaidInput.checked = false;
  formTitle.textContent = 'Add Student';
  saveBtn.textContent = 'Save Student';
  cancelEditBtn.style.display = 'none';
}

function fillForm(student) {
  idInput.value = student._id;
  nameInput.value = student.name || '';
  emailInput.value = student.email || '';
  phoneInput.value = student.phone || '';
  courseInput.value = student.course || '';
  feesPaidInput.checked = !!student.feesPaid;
  notesInput.value = student.notes || '';
  formTitle.textContent = 'Edit Student';
  saveBtn.textContent = 'Update Student';
  cancelEditBtn.style.display = 'inline-block';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
    course: courseInput.value.trim(),
    feesPaid: feesPaidInput.checked,
    notes: notesInput.value.trim()
  };

  try {
    if (idInput.value) {
      await updateStudent(idInput.value, payload);
      showToast('Student updated', 'success');
    } else {
      await createStudent(payload);
      showToast('Student created', 'success');
    }
    resetForm();
    await load(searchInput.value.trim());
  } catch (err) {
    showToast(err.message, 'error');
  }
});

cancelEditBtn.addEventListener('click', () => resetForm());

tableBody.addEventListener('click', async (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const row = e.target.closest('tr');
  const id = row?.dataset?.id;
  if (!id) return;

  const action = btn.dataset.action;
  if (action === 'edit') {
    // Pull the current row values to form
    const cells = row.querySelectorAll('td');
    const student = {
      _id: id,
      name: cells[0].textContent,
      email: cells[1].textContent,
      phone: cells[2].textContent,
      course: cells[3].textContent,
      feesPaid: cells[4].textContent.includes('✅'),
      notes: ''
    };
    fillForm(student);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'delete') {
    if (!confirm('Delete this student?')) return;
    try {
      await deleteStudent(id);
      showToast('Student deleted', 'success');
      await load(searchInput.value.trim());
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
});

searchInput.addEventListener('input', async (e) => {
  const q = e.target.value.trim();
  await load(q);
});

refreshBtn.addEventListener('click', async () => {
  searchInput.value = '';
  await load();
});

load();