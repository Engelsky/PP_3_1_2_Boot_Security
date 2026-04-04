/* global $ */

/**
 * @typedef {Object} RoleDto
 * @property {number} id
 * @property {string} name
 */

/**
 * @typedef {Object} UserResponseDto
 * @property {number} id
 * @property {string} name
 * @property {string} lastName
 * @property {string} email
 * @property {string} username
 * @property {RoleDto[]} roles
 */
document.addEventListener('DOMContentLoaded', async () => {
    const csrfToken = document.querySelector('meta[name="_csrf"]').content;
    const csrfHeader = document.querySelector('meta[name="_csrf_header"]').content;

    const currentUserEmail = document.getElementById('currentUserEmail');
    const currentUserRoles = document.getElementById('currentUserRoles');
    const usersTableBody = document.getElementById('usersTableBody');

    const newUserForm = document.getElementById('newUserForm');
    const editUserForm = document.getElementById('editUserForm');
    const deleteUserForm = document.getElementById('deleteUserForm');

    const newUserRoles = document.getElementById('newUserRoles');
    const editUserRoles = document.getElementById('editUserRoles');
    const deleteUserRoles = document.getElementById('deleteUserRoles');

    /** @type {UserResponseDto[]} */
    let users = [];
    /** @type {RoleDto[]} */
    let roles = [];
    let deleteUserId = null;

    async function request(url, method = 'GET', body = null) {
        const options = {
            method: method,
            headers: {}
        };

        if (body !== null) {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(body);
        }

        if (method !== 'GET') {
            options.headers[csrfHeader] = csrfToken;
        }

        const response = await fetch(url, options);

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `HTTP error: ${response.status}`);
        }

        const responseText = await response.text();

        if (!responseText) {
            return null;
        }

        return JSON.parse(responseText);
    }

    function normalizeRoleName(roleName) {
        return roleName.replace('ROLE_', '');
    }

    /**
     * @param {RoleDto[]} userRoles
     * @returns {string}
     */
    function rolesToText(userRoles) {
        return userRoles.map(role => normalizeRoleName(role.name)).join(' ');
    }

    function fillRoleSelect(select, selectedIds = []) {
        select.innerHTML = '';

        roles.forEach(role => {
            const option = document.createElement('option');
            option.value = role.id;
            option.textContent = normalizeRoleName(role.name);

            if (selectedIds.includes(role.id)) {
                option.selected = true;
            }

            select.appendChild(option);
        });
    }

    function getSelectedRoleIds(select) {
        return Array.from(select.selectedOptions).map(option => Number(option.value));
    }

    function getFormData(form, roleSelect) {
        return {
            id: form.elements.id && form.elements.id.value ? Number(form.elements.id.value) : null,
            name: form.elements.name.value,
            lastName: form.elements.lastName.value,
            email: form.elements.email.value,
            username: form.elements.username.value,
            password: form.elements.password.value,
            roleIds: getSelectedRoleIds(roleSelect)
        };
    }

    /**
     * @param {UserResponseDto} user
     */
    function renderCurrentUser(user) {
        currentUserEmail.textContent = user.email;
        currentUserRoles.textContent = rolesToText(user.roles);
    }

    function renderUsersTable() {
        usersTableBody.innerHTML = '';

        users.forEach(user => {
            const row = document.createElement('tr');

            row.innerHTML = `
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.lastName}</td>
                <td>${user.email}</td>
                <td>${user.username}</td>
                <td>${rolesToText(user.roles)}</td>
                <td>
                    <button type="button" class="btn btn-info text-white edit-btn" data-id="${user.id}">
                        Edit
                    </button>
                </td>
                <td>
                    <button type="button" class="btn btn-danger delete-btn" data-id="${user.id}">
                        Delete
                    </button>
                </td>
            `;

            usersTableBody.appendChild(row);
        });
    }

    /**
     * @param {number} userId
     */
    function openEditModal(userId) {
        const user = users.find(u => u.id === userId);
        if (!user) {
            return;
        }

        document.getElementById('editId').value = user.id;
        document.getElementById('editName').value = user.name;
        document.getElementById('editLastName').value = user.lastName;
        document.getElementById('editEmail').value = user.email;
        document.getElementById('editUsername').value = user.username;
        document.getElementById('editPassword').value = '';

        fillRoleSelect(editUserRoles, user.roles.map(role => role.id));

        $('#editModal').modal('show');
    }

    function openDeleteModal(userId) {
        const user = users.find(u => u.id === userId);
        if (!user) {
            return;
        }

        deleteUserId = user.id;

        document.getElementById('deleteId').value = user.id;
        document.getElementById('deleteName').value = user.name;
        document.getElementById('deleteLastName').value = user.lastName;
        document.getElementById('deleteEmail').value = user.email;
        document.getElementById('deleteUsername').value = user.username;

        fillRoleSelect(deleteUserRoles, user.roles.map(role => role.id));

        $('#deleteModal').modal('show');
    }

    async function loadCurrentUser() {
        const currentUser = await request('/api/user/current');
        renderCurrentUser(currentUser);
    }

    async function loadRoles() {
        roles = await request('/api/admin/roles');
        fillRoleSelect(newUserRoles);
    }

    async function loadUsers() {
        users = await request('/api/admin/users');
        renderUsersTable();
    }

    usersTableBody.addEventListener('click', event => {
        const editButton = event.target.closest('.edit-btn');
        const deleteButton = event.target.closest('.delete-btn');

        if (editButton) {
            openEditModal(Number(editButton.dataset.id));
        }

        if (deleteButton) {
            openDeleteModal(Number(deleteButton.dataset.id));
        }
    });

    newUserForm.addEventListener('submit', async event => {
        event.preventDefault();

        try {
            const newUser = getFormData(newUserForm, newUserRoles);
            await request('/api/admin/users', 'POST', newUser);

            newUserForm.reset();
            fillRoleSelect(newUserRoles);

            $('a[href="#usersTable"]').tab('show');
            await loadUsers();
        } catch (error) {
            alert('Ошибка при создании пользователя: ' + error.message);
        }
    });

    editUserForm.addEventListener('submit', async event => {
        event.preventDefault();

        try {
            const updatedUser = getFormData(editUserForm, editUserRoles);
            await request(`/api/admin/users/${updatedUser.id}`, 'PUT', updatedUser);

            $('#editModal').modal('hide');
            await loadUsers();
        } catch (error) {
            alert('Ошибка при обновлении пользователя: ' + error.message);
        }
    });

    deleteUserForm.addEventListener('submit', async event => {
        event.preventDefault();

        try {
            await request(`/api/admin/users/${deleteUserId}`, 'DELETE');

            $('#deleteModal').modal('hide');
            await loadUsers();
        } catch (error) {
            alert('Ошибка при удалении пользователя: ' + error.message);
        }
    });
// можно делать часть запросов параллельно через await Promise.all([]), но оставляю пока вот так
    try {
        await loadCurrentUser();
        await loadRoles();
        await loadUsers();
    } catch (error) {
        alert('Ошибка при загрузке данных: ' + error.message);
    }
});