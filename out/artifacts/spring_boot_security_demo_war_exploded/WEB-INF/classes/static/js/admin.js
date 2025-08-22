// src/main/resources/static/js/admin.js

// Глобальный state
let currentFilter = null;
let allRoles = [];

document.addEventListener('DOMContentLoaded', () => {
    loadRoles();     // Загружаем роли: фильтры и чекбоксы
    loadUsers();     // Загружаем таблицу пользователей
    bindCreateForm();

    // Очистка фильтра
    document.getElementById('clear-filter')
        .addEventListener('click', () => {
            currentFilter = null;
            highlightActiveFilter();
            loadUsers();
        });

    // Делегирование кликов по кнопкам Edit/Delete
    document.getElementById('users-table')
        .addEventListener('click', e => {
            const btn = e.target;
            if (btn.matches('.btn-edit')) {
                const id = btn.getAttribute('data-id');
                $(`#editModal-${id}`).modal('show');
            }
            if (btn.matches('.btn-delete')) {
                const id = btn.getAttribute('data-id');
                $(`#deleteModal-${id}`).modal('show');
            }
        });
});

// Загружает список ролей и рендерит фильтры и чекбоксы
async function loadRoles() {
    const res = await fetch('/api/roles');
    allRoles = await res.json();

    // Рендер фильтров
    const filters = document.getElementById('role-filters');
    filters.innerHTML = '';
    allRoles.forEach(r => {
        const a = document.createElement('a');
        a.href = '#';
        a.className = 'list-group-item list-group-item-action';
        a.innerText = r.name;
        a.dataset.role = r.name;
        a.addEventListener('click', () => {
            currentFilter = r.name;
            highlightActiveFilter();
            loadUsers();
        });
        filters.append(a);
    });
    highlightActiveFilter();

    // Рендер чекбоксов в форме создания
    const createRoles = document.getElementById('create-roles');
    createRoles.innerHTML = '';
    allRoles.forEach(r => {
        const div = document.createElement('div');
        div.className = 'form-check';
        div.innerHTML = `
            <input class="form-check-input" type="checkbox" name="selectedRoles" 
                   value="${r.name}" id="role-${r.name}">
            <label class="form-check-label" for="role-${r.name}">${r.name}</label>
        `;
        createRoles.append(div);
    });
}

// Подсвечивает активный фильтр
function highlightActiveFilter() {
    document.querySelectorAll('#role-filters .list-group-item')
        .forEach(a => {
            a.classList.toggle('active', a.dataset.role === currentFilter);
        });
}

// Загружает и рендерит список пользователей + модалки
async function loadUsers() {
    let url = '/api/admin/users';
    if (currentFilter) {
        url += '?selectedRoles=' + encodeURIComponent(currentFilter);
    }
    const res = await fetch(url);
    const users = await res.json();

    const tbody = document.querySelector('#users-table tbody');
    tbody.innerHTML = '';
    const modals = document.getElementById('modals-container');
    modals.innerHTML = '';

    users.forEach(u => {
        // Строка таблицы
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${u.id}</td>
            <td>${u.firstName}</td>
            <td>${u.lastName}</td>
            <td>${u.age}</td>
            <td>${u.email}</td>
            <td>${u.roles.map(r => `<span class="badge badge-secondary mr-1">${r.name}</span>`).join('')}</td>
            <td>
                <button class="btn btn-sm btn-info btn-edit" data-id="${u.id}">Edit</button>
                <button class="btn btn-sm btn-danger btn-delete" data-id="${u.id}">Delete</button>
            </td>
        `;
        tbody.append(tr);

        // Модалка редактирования
        modals.innerHTML += getEditModalHtml(u);
        // Модалка удаления
        modals.innerHTML += getDeleteModalHtml(u);
    });
}

// Генерация HTML модалки редактирования
function getEditModalHtml(u) {
    return `
<div class="modal fade" id="editModal-${u.id}" tabindex="-1" role="dialog" data-backdrop="false">
  <div class="modal-dialog" role="document">
    <div class="modal-content">
      <form onsubmit="event.preventDefault(); updateUser(${u.id});">
        <div class="modal-header">
          <h5 class="modal-title">Edit User</h5>
          <button type="button" class="close" data-dismiss="modal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>ID</label>
            <input type="text" class="form-control" value="${u.id}" disabled />
          </div>
          <div class="form-group">
            <label>First Name</label>
            <input name="firstName" class="form-control" value="${u.firstName}" required />
          </div>
          <div class="form-group">
            <label>Last Name</label>
            <input name="lastName" class="form-control" value="${u.lastName}" required />
          </div>
          <div class="form-group">
            <label>Age</label>
            <input type="number" name="age" class="form-control" value="${u.age}" min="0" required />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" name="email" class="form-control" value="${u.email}" required />
          </div>
          <div class="form-group">
            <label>Password <small class="text-muted">(leave blank to keep)</small></label>
            <input type="password" name="password" class="form-control" placeholder="(leave blank)" />
          </div>
          <div class="form-group">
            <label>Roles</label>
            ${allRoles.map(r => `
              <div class="form-check">
                <input class="form-check-input" type="checkbox"
                       name="selectedRoles" value="${r.name}"
                       ${u.roles.some(ur => ur.name === r.name) ? 'checked' : ''}
                       id="edit-${u.id}-role-${r.name}">
                <label class="form-check-label" for="edit-${u.id}-role-${r.name}">
                  ${r.name}
                </label>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="modal-footer">
          <button type="submit" class="btn btn-primary">Save changes</button>
          <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
        </div>
      </form>
    </div>
  </div>
</div>`;
}

// Генерация HTML модалки удаления
function getDeleteModalHtml(u) {
    return `
<div class="modal fade" id="deleteModal-${u.id}" tabindex="-1" role="dialog" data-backdrop="false">
  <div class="modal-dialog" role="document">
    <div class="modal-content">
      <form onsubmit="event.preventDefault(); deleteUser(${u.id});">
        <div class="modal-header">
          <h5 class="modal-title">Delete User</h5>
          <button type="button" class="close" data-dismiss="modal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>ID</label>
            <input type="text" class="form-control" value="${u.id}" disabled />
          </div>
          <div class="form-group">
            <label>First Name</label>
            <input type="text" class="form-control" value="${u.firstName}" disabled />
          </div>
          <div class="form-group">
            <label>Last Name</label>
            <input type="text" class="form-control" value="${u.lastName}" disabled />
          </div>
          <div class="form-group">
            <label>Age</label>
            <input type="number" class="form-control" value="${u.age}" disabled />
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" class="form-control" value="${u.email}" disabled />
          </div>
          <div class="form-group">
            <label>Roles</label>
            <div>${u.roles.map(r => `<span class="badge badge-secondary mr-1">${r.name}</span>`).join('')}</div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-dismiss="modal">Cancel</button>
          <button type="submit" class="btn btn-danger">Confirm Delete</button>
        </div>
      </form>
    </div>
  </div>
</div>`;
}

// Обработка формы создания нового пользователя
function bindCreateForm() {
    document.getElementById('create-form')
        .addEventListener('submit', async e => {
            e.preventDefault();
            const form = e.target;
            const data = {
                firstName: form.firstName.value,
                lastName:  form.lastName.value,
                age:       +form.age.value,
                email:     form.email.value,
                password:  form.password.value
            };
            const roles = Array.from(form.selectedRoles)
                .filter(cb => cb.checked)
                .map(cb => cb.value);

            await fetch('/api/admin/users?selectedRoles=' +
                roles.map(r => encodeURIComponent(r)).join('&selectedRoles='), {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            form.reset();
            loadUsers();
            $('.nav-tabs a[href="#users"]').tab('show');
        });
}

// Обновление пользователя
async function updateUser(id) {
    const modal = document.getElementById(`editModal-${id}`);
    const form  = modal.querySelector('form');
    const data  = {};
    form.querySelectorAll('input[name]').forEach(inp => {
        if (inp.name !== 'selectedRoles') {
            data[inp.name] = inp.value;
        }
    });
    const roles = Array.from(form.selectedRoles)
        .filter(cb => cb.checked)
        .map(cb => cb.value);

    await fetch(`/api/admin/users/${id}?selectedRoles=` +
        roles.map(r => encodeURIComponent(r)).join('&selectedRoles='), {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data)
    });
    $(`#editModal-${id}`).modal('hide');
    loadUsers();
}

// Удаление пользователя
async function deleteUser(id) {
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    $(`#deleteModal-${id}`).modal('hide');
    loadUsers();
}
