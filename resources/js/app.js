const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
let editingUserId = null;

function getHeaders() {
    return {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-CSRF-TOKEN': csrfToken,
    };
}

async function loadUsers() {
    try {
        const response = await fetch('/api/users');
        const users = await response.json();
        displayUsers(users);
    } catch (error) {
        console.error('Error al cargar usuarios:', error);
        Swal.fire('Error', 'Error al cargar usuarios', 'error');
    }
}

function displayUsers(users) {
    const usersContainer = document.getElementById('users');
    usersContainer.innerHTML = '';

    if (!users || users.length === 0) {
        usersContainer.innerHTML = '<p class="text-gray-500">No hay usuarios registrados.</p>';
        return;
    }

    users.forEach(user => {
        const card = document.createElement('div');
        card.className = 'bg-gray-50 p-4 rounded-lg ';
        card.innerHTML = `
          <div class="bg-white rounded-lg p-4 flex flex-col justify-between h-full">
    
    <!-- Body -->
    <div>
        <h3 class="font-semibold text-gray-800">${user.name} ${user.apellido}</h3>
        <p class="text-gray-600">${user.email}</p>
        <p class="text-sm text-gray-500">ID: ${user.id}</p>
    </div>

    <!-- Footer -->
    <div class="flex justify-end gap-2 mt-4 pt-4">
        <button onclick="editUser(${user.id})"
            class="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-sm whitespace-nowrap">
            Editar
        </button>
        <button onclick="deleteUser(${user.id})"
            class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm whitespace-nowrap">
            Eliminar
        </button>
    </div>
</div>
        `;
        usersContainer.appendChild(card);
    });
}

async function editUser(id) {
    try {
        const response = await fetch(`/api/users/${id}`);
        if (!response.ok) {
            throw new Error('Error al cargar usuario');
        }
        
        const user = await response.json();

        document.getElementById('nombre').value = user.name || '';
        document.getElementById('apellido').value = user.apellido || '';
        document.getElementById('correo').value = user.email || '';
        document.getElementById('clave').value = '';
        
        document.getElementById('submitButton').textContent = 'Actualizar';
        document.getElementById('cancelButton').classList.remove('hidden');
        
        editingUserId = id;
        
        // Scroll al formulario
        document.getElementById('userForm').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Error al cargar usuario:', error);
        Swal.fire('Error', 'Error al cargar usuario para editar', 'error');
    }
}

function cancelEdit() {
    resetForm();
}

function resetForm() {
    document.getElementById('userForm').reset();
    document.getElementById('submitButton').textContent = 'Guardar';
    document.getElementById('cancelButton').classList.add('hidden');
    editingUserId = null;
}

async function deleteUser(id) {
    Swal.fire({
        title: '¿Estás seguro?',
        text: 'Este usuario será eliminado permanentemente',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                const response = await fetch(`/api/users/${id}`, {
                    method: 'DELETE',
                    headers: getHeaders(),
                });

                if (!response.ok) {
                    throw new Error('Error al eliminar usuario');
                }

                Swal.fire('Eliminado', 'Usuario eliminado correctamente', 'success');
                await loadUsers();
            } catch (error) {
                console.error('Error al eliminar usuario:', error);
                Swal.fire('Error', 'Error al eliminar usuario', 'error');
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const userForm = document.getElementById('userForm');
    const cancelButton = document.getElementById('cancelButton');

    cancelButton.addEventListener('click', cancelEdit);

    userForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const formData = {
            name: document.getElementById('nombre').value.trim(),
            apellido: document.getElementById('apellido').value.trim(),
            email: document.getElementById('correo').value.trim(),
            password: document.getElementById('clave').value.trim(),
        };

        // Validar campos
        if (!formData.name || !formData.apellido || !formData.email) {
            Swal.fire('Validación', 'Por favor completa todos los campos requeridos', 'warning');
            return;
        }

        try {
            if (editingUserId) {
                // Actualizar usuario
                const response = await fetch(`/api/users/${editingUserId}`, {
                    method: 'PUT',
                    headers: getHeaders(),
                    body: JSON.stringify(formData),
                });

                if (!response.ok) {
                    const error = await response.json();
                    throw new Error(error.message || 'Error al actualizar usuario');
                }

                Swal.fire('Éxito', 'Usuario actualizado correctamente', 'success');
            } else {
                // Crear usuario
                if (!formData.password) {
                    Swal.fire('Validación', 'La contraseña es requerida para crear un nuevo usuario', 'warning');
                    return;
                }

                const response = await fetch('/api/users', {
                    method: 'POST',
                    headers: getHeaders(),
                    body: JSON.stringify(formData),
                });

                if (!response.ok) {
                    const error = await response.json();
                    throw new Error(error.message || 'Error al crear usuario');
                }

                Swal.fire('Éxito', 'Usuario creado correctamente', 'success');
            }

            resetForm();
            await loadUsers();
        } catch (error) {
            console.error('Error:', error);
            Swal.fire('Error', error.message, 'error');
        }
    });

    // Cargar usuarios al iniciar
    loadUsers();
});

window.editUser = editUser;
window.deleteUser = deleteUser;

