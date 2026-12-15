const socket = io();

const form = document.getElementById('upload-form');
const uploadBtn = document.getElementById('upload-btn');
const itemsEl = document.getElementById('items');
const onlineEl = document.getElementById('online-count');
const statusEl = document.getElementById('status');
const replaceInput = document.getElementById('replace-input');

const maxSize = 5 * 1024 * 1024;
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

let items = [];
let replaceId = null;

// ---------- helpers ----------

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text == null ? '' : text).replace(/[&<>"']/g, (c) => map[c]);
}

async function api(url, options) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));

  if (!res.ok || data.success === false) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

function setStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = 'status ' + (type || '');
}

function checkFile(file) {
  if (!allowedTypes.includes(file.type)) {
    return 'Only jpeg, png and webp images are allowed';
  }
  if (file.size > maxSize) {
    return 'File is too large, the maximum is 5MB';
  }
  return null;
}

// ---------- rendering ----------

function cardHtml(item) {
  let quote = '';
  if (item.extraData && item.extraData.text) {
    quote =
      '<p class="quote">"' + escapeHtml(item.extraData.text) + '" <span>- ' +
      escapeHtml(item.extraData.author) + '</span></p>';
  }

  return (
    '<article class="card" data-id="' + item._id + '">' +
      '<img src="' + escapeHtml(item.fileUrl) + '" alt="' + escapeHtml(item.title) + '">' +
      '<div class="card-body">' +
        '<h3>' + escapeHtml(item.title) + '</h3>' +
        '<p>' + escapeHtml(item.description) + '</p>' +
        quote +
        '<div class="actions">' +
          '<button data-action="replace" class="secondary">Replace image</button>' +
          '<button data-action="delete" class="danger">Delete</button>' +
        '</div>' +
      '</div>' +
    '</article>'
  );
}

function render() {
  if (items.length === 0) {
    itemsEl.innerHTML = '<p class="empty">No items yet. Upload the first one!</p>';
    return;
  }
  itemsEl.innerHTML = items.map(cardHtml).join('');
}

function upsertItem(item) {
  const index = items.findIndex((i) => i._id === item._id);
  if (index === -1) {
    items.unshift(item);
  } else {
    items[index] = item;
  }
  render();
}

// ---------- load data ----------

async function loadItems() {
  try {
    const data = await api('/api/items');
    items = data.items;
    render();
  } catch (error) {
    itemsEl.innerHTML = '<p class="empty">Could not load items: ' + escapeHtml(error.message) + '</p>';
  }
}

// ---------- upload form ----------

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const file = form.elements.file.files[0];
  if (!file) {
    setStatus('Please choose a file', 'error');
    return;
  }

  const problem = checkFile(file);
  if (problem) {
    setStatus(problem, 'error');
    return;
  }

  const formData = new FormData(form);

  uploadBtn.disabled = true;
  setStatus('Uploading...', '');

  try {
    const data = await api('/api/items', { method: 'POST', body: formData });
    upsertItem(data.item);
    form.reset();
    setStatus('Uploaded successfully', 'ok');
  } catch (error) {
    setStatus(error.message, 'error');
  } finally {
    uploadBtn.disabled = false;
  }
});

// ---------- buttons on the cards ----------

itemsEl.addEventListener('click', async (e) => {
  const button = e.target.closest('button');
  if (!button) return;

  const card = button.closest('.card');
  const id = card.dataset.id;
  const action = button.dataset.action;

  try {
    if (action === 'delete') {
      if (!confirm('Delete this item?')) return;
      await api('/api/items/' + id, { method: 'DELETE' });
    }

    if (action === 'replace') {
      replaceId = id;
      replaceInput.value = '';
      replaceInput.click();
    }
  } catch (error) {
    setStatus(error.message, 'error');
  }
});

// replace the image of an item
replaceInput.addEventListener('change', async () => {
  const file = replaceInput.files[0];
  if (!file || !replaceId) return;

  const problem = checkFile(file);
  if (problem) {
    setStatus(problem, 'error');
    return;
  }

  const formData = new FormData();
  formData.append('file', file);

  setStatus('Replacing image...', '');

  try {
    const data = await api('/api/items/' + replaceId, { method: 'PUT', body: formData });
    upsertItem(data.item);
    setStatus('Image replaced', 'ok');
  } catch (error) {
    setStatus(error.message, 'error');
  }
});

// ---------- Socket.IO events ----------

socket.on('online_users', (count) => {
  onlineEl.textContent = count;
});

socket.on('item_created', (item) => {
  upsertItem(item);
});

socket.on('item_updated', (item) => {
  upsertItem(item);
});

socket.on('item_deleted', (data) => {
  items = items.filter((i) => i._id !== data.id);
  render();
});

loadItems();
