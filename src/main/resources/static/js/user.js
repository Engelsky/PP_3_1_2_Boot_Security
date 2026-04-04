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
    const currentUserEmail = document.getElementById('currentUserEmail');
    const currentUserRoles = document.getElementById('currentUserRoles');
    const userTableBody = document.getElementById('userTableBody');
    const adminMenuItem = document.getElementById('adminMenuItem');

    async function request(url){
        const response = await fetch(url);

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `HTTP Error: ${response.status}`);
        }

        return await response.json();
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

    /**
     * @param {UserResponseDto} user
     */
    function renderCurrentUser(user) {
        currentUserEmail.textContent = user.email;
        currentUserRoles.textContent = rolesToText(user.roles);

        userTableBody.innerHTML = `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.lastName}</td>
                <td>${user.email}</td>
                <td>${user.username}</td>
                <td>${rolesToText(user.roles)}</td>
            </tr>    
        `;

        if (adminMenuItem && user.roles.some(role => role.name === 'ROLE_ADMIN')) {
            adminMenuItem.classList.remove('d-none');
        }
    }

    try {
        const user = await request('/api/user/current');
        renderCurrentUser(user);
    } catch (error) {
        alert('Ошибка при загрузке пользователя: ' + error.message);
    }
});