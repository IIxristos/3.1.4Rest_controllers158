// src/main/resources/static/js/admin.js

// Глобальный state
let currentFilter = null;
let allRoles = [];

document.addEventListener('DOMContentLoaded', async () => {
    // Попробуем получить текущего пользователя — если он админ, установим фильтр ADMIN и скроем Clear
    try {
        const meRes = await fetch('/api/user/me');
        if (meRes.ok) {
            const me = await meRes.json();
            if (Array.isArray(me.roles) && me.roles.some(r => r.name === 'ADMIN')) {
                currentFilter = 'ADMIN';
                const clearBtn = document.getElementById('clear-filter');
                if (clearBtn) clearBtn.style.display = 'none';
            }
        } else {
            console.warn('Не удалось получить текущего пользователя: ', meRes.status);
        }
    } catch (err) {
        console.warn('Ошибка при получении текущего пользователя:', err);
    }

    // Загружаем роли и пользователей (loadRoles использует currentFilter для подсветки)
    await loadRoles();     // Загружает роли: фильтры и чекбоксы
    await loadUsers();     // Загружает таблицу пользователей
    bindCreateForm();

    // Делегирование кликов по кнопкам Edit/Delete (более устойчиво к вложенным элементам)
    document.getElementById('users-table')
        .addEventListener('click', e => {
            const btn = e.target.closest('button');
            if (!btn) return;
            if (btn.classList.contains('btn-edit')) {
                const id = btn.getAttribute('data-id');
                $(`#editModal-${id}`).modal('show');
            }
            if (btn.classList.contains('btn-delete')) {
                const id = btn.getAttribute('data-id');
                $(`#deleteModal-${id}`).modal('show');
            }
        });

    // Очистка фильтра (если кнопка существует и видима)
    const clearFilterBtn = document.getElementById('clear-filter');
    if (clearFilterBtn) {
        clearFilterBtn.addEventListener('click', () => {
            currentFilter = null;
            highlightActiveFilter();
            loadUsers();
        });
    }
});

// --- HELPERS ---

/**
 * Построить строку query для selectedRoles:
 * [] -> ''
 * ['ADMIN','USER'] -> '?selectedRoles=ADMIN&selectedRoles=USER'
 */
function buildRolesQueryParam(roles) {
    if (!roles || roles.length === 0) return '';
    return '?selectedRoles=' + roles.map(r => encodeURIComponent(r)).join('&selectedRoles=');
}

async function safeJsonResponse(res) {
    const text = await res.text();
    try {
        return JSON.parse(text);
    } catch (e) {
        return text;
    }
}

function showError(msg) {
    // простая обработка ошибок — можно заменить на модал/тост
    alert(msg);
    console.error(msg);
}

// --- ROLES & FILTERS ---

// Загружает список ролей и рендерит фильтры и чекбоксы
async function loadRoles() {
    try {
        const res = await fetch('/api/roles');
        if (!res.ok) {
            const body = await safeJsonResponse(res);
            showError('Не удалось загрузить роли: ' + res.status + '\n' + JSON.stringify(body));
            return;
        }
        allRoles = await res.json();

        // --- СОРТИРОВКА: ADMIN первым, USER вторым, остальные по алфавиту ---
        const priority = ['ADMIN', 'USER'];
        allRoles.sort((a, b) => {
            const ia = priority.indexOf(a.name);
            const ib = priority.indexOf(b.name);
            const aHas = ia !== -1;
            const bHas = ib !== -1;

            if (aHas || bHas) {
                if (aHas && bHas) return ia - ib; // both in priority — keep order by priority array
                return aHas ? -1 : 1; // one is priority — it goes first
            }
            return a.name.localeCompare(b.name); // neither in priority — alphabetical
        });
        // -----------------------------------------------------------

        // Рендер фильтров
        const filters = document.getElementById('role-filters');
        filters.innerHTML = '';
        allRoles.forEach(r => {
            const a = document.createElement('a');
            a.href = '#';
            a.className = 'list-group-item list-group-item-action';
            a.innerText = r.name;
            a.dataset.role = r.name;
            a.addEventListener('click', (ev) => {
                ev.preventDefault();
                currentFilter = r.name;
                highlightActiveFilter();
                loadUsers();
            });
            filters.append(a);
        });
        highlightActiveFilter();

        // Рендер чекбоксов в форме создания
        const createRoles = document.getElementById('create-roles');
        if (createRoles) {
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
    } catch (err) {
        showError('Ошибка при загрузке ролей: ' + err);
    }
}

// Подсвечивает активный фильтр
function highlightActiveFilter() {
    document.querySelectorAll('#role-filters .list-group-item')
        .forEach(a => {
            a.classList.toggle('active', a.dataset.role === currentFilter);
        });
}

// --- USERS LIST & MODALS ---

// Загружает и рендерит список пользователей + модалки
async function loadUsers() {
    try {
        let url = '/api/admin/users';
        if (currentFilter) {
            url += '?selectedRoles=' + encodeURIComponent(currentFilter);
        }
        const res = await fetch(url);
        if (!res.ok) {
            const body = await safeJsonResponse(res);
            showError('Не удалось загрузить пользователей: ' + res.status + '\n' + JSON.stringify(body));
            return;
        }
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
    } catch (err) {
        showError('Ошибка при загрузке пользователей: ' + err);
    }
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

// --- FORM: CREATE ---

// Обработка формы создания нового пользователя
function bindCreateForm() {
    const createForm = document.getElementById('create-form');
    if (!createForm) return;

    createForm.addEventListener('submit', async e => {
        e.preventDefault();
        const form = e.target;
        const data = {
            firstName: form.firstName.value,
            lastName:  form.lastName.value,
            age:       +form.age.value,
            email:     form.email.value,
            password:  form.password.value
        };

        // roles
        const roles = Array.from(form.querySelectorAll('input[name="selectedRoles"]'))
            .filter(cb => cb.checked)
            .map(cb => cb.value);

        const url = '/api/admin/users' + buildRolesQueryParam(roles);

        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            if (!res.ok) {
                const body = await safeJsonResponse(res);
                showError('Create failed: ' + res.status + '\n' + JSON.stringify(body));
                return;
            }
            form.reset();
            // обновляем UI
            await loadUsers();
            // переключаем вкладку на Users (если используются Bootstrap табы)
            $('.nav-tabs a[href="#users"]').tab('show');
        } catch (err) {
            showError('Ошибка при создании пользователя: ' + err);
        }
    });
}

// --- UPDATE ---

// Обновление пользователя
async function updateUser(id) {
    const modal = document.getElementById(`editModal-${id}`);
    if (!modal) {
        showError('Modal not found: ' + id);
        return;
    }
    const form  = modal.querySelector('form');
    const data  = {};

    // Собираем все input с name (кроме чекбоксов selectedRoles — их соберём отдельно)
    form.querySelectorAll('input[name]').forEach(inp => {
        if (inp.type === 'checkbox' && inp.name === 'selectedRoles') return;
        if (inp.name) {
            // Пропускаем пустой пароль — не отправляем ключ совсем
            if (inp.name === 'password' && inp.value.trim() === '') return;
            if (inp.type === 'number') {
                data[inp.name] = inp.value !== '' ? Number(inp.value) : null;
            } else {
                data[inp.name] = inp.value;
            }
        }
    });

    // roles
    const roles = Array.from(form.querySelectorAll('input[name="selectedRoles"]'))
        .filter(cb => cb.checked)
        .map(cb => cb.value);

    const url = `/api/admin/users/${id}` + buildRolesQueryParam(roles);

    try {
        const res = await fetch(url, {
            method: 'PATCH',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });
        if (!res.ok) {
            const body = await safeJsonResponse(res);
            showError('Update failed: ' + res.status + '\n' + JSON.stringify(body));
            return;
        }
        $(`#editModal-${id}`).modal('hide');
        await loadUsers();
    } catch (err) {
        showError('Ошибка при обновлении пользователя: ' + err);
    }
}

// --- DELETE ---

// Удаление пользователя
async function deleteUser(id) {
    try {
        const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
        if (!res.ok) {
            const body = await safeJsonResponse(res);
            showError('Delete failed: ' + res.status + '\n' + JSON.stringify(body));
            return;
        }
        $(`#deleteModal-${id}`).modal('hide');
        await loadUsers();
    } catch (err) {
        showError('Ошибка при удалении пользователя: ' + err);
    }
}
