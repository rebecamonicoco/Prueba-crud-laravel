# CRUD de Usuarios con Laravel, MySQL y Vite

Un CRUD completo (Crear, Leer, Actualizar, Eliminar) de usuarios construido con Laravel 11, MySQL, Tailwind CSS, Vite y SweetAlert2.

## 📋 Requisitos Previos

Valida que estas herramientas estén instaladas:

```bash
php -v              # PHP 8.1+
composer -V         # Composer
laravel -V          # Laravel Installer
node -v             # Node.js 18+
npm -v              # npm 9+
```

Si alguna falta, instálala antes de continuar.

---

## 🚀 Instalación Paso a Paso

### Paso 1: Crear el proyecto Laravel

```bash
composer create-project laravel/laravel crud_prueba
cd crud_prueba
```

---

### Paso 2: Configurar la Base de Datos

#### 2.1 Crear la base de datos en MySQL

```sql
CREATE DATABASE crud_prueba CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 2.2 Configurar el archivo `.env`

Abre `.env` en la raíz del proyecto y modifica:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=crud_prueba
DB_USERNAME=root
DB_PASSWORD=

SESSION_DRIVER=database
```

---

### Paso 3: Modificar el Modelo User

Edita `app/Models/User.php`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

#[Fillable(['name', 'apellido', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
}
```

**¿Por qué?** Agregamos el campo `apellido` y lo hacemos asignable (`Fillable`).

---

### Paso 4: Crear el Controlador UserController

```bash
php artisan make:controller UserController
```

Edita `app/Http/Controllers/UserController.php`:

```php
<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    // GET /api/users - Listar todos
    public function index()
    {
        return response()->json(User::all());
    }

    // POST /api/users - Crear
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'apellido' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
        ]);

        $data['password'] = Hash::make($data['password']);
        $user = User::create($data);

        return response()->json($user, 201);
    }

    // GET /api/users/{user} - Obtener 1
    public function show(User $user)
    {
        return response()->json($user);
    }

    // PUT /api/users/{user} - Actualizar
    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'apellido' => 'required|string|max:255',
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => 'nullable|string|min:8',
        ]);

        if (!empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $user->update($data);
        return response()->json($user);
    }

    // DELETE /api/users/{user} - Eliminar
    public function destroy(User $user)
    {
        $user->delete();
        return response()->json(['message' => 'Usuario eliminado']);
    }
}
```

**¿Por qué?** Las 5 funciones CRUD que atienden las peticiones HTTP.

---

### Paso 5: Configurar las Rutas

Edita `routes/web.php`:

```php
<?php

use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::apiResource('/api/users', UserController::class);
```

**¿Por qué?** `apiResource` genera automáticamente 5 rutas REST:
- `GET /api/users` → `index()`
- `POST /api/users` → `store()`
- `GET /api/users/1` → `show()`
- `PUT /api/users/1` → `update()`
- `DELETE /api/users/1` → `destroy()`

---

### Paso 6: Crear las Migraciones

#### 6.1 Generar migración de `apellido`

```bash
php artisan make:migration add_apellido_to_users_table --table=users
```

Edita el archivo generado en `database/migrations/`:

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('apellido')->after('name');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('apellido');
        });
    }
};
```

#### 6.2 Crear migración de `sessions`

```bash
php artisan make:migration create_sessions_table
```

Edita la migración:

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->text('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
    }
};
```

#### 6.3 Ejecutar las migraciones

```bash
php artisan migrate
```

Esto crea las tablas en MySQL.

---

### Paso 7: Crear la Vista

Reemplaza `resources/views/welcome.blade.php`:

```blade
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>CRUD Prueba</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
</head>
<body class="bg-gray-100 py-8 px-4">
    <div class="max-w-7xl mx-auto">
        <h1 class="text-4xl font-bold text-gray-800 mb-8 text-center">CRUD de Usuarios</h1>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <!-- Formulario -->
            <div class="bg-white p-8 rounded-lg shadow-lg">
                <h2 class="text-2xl font-bold text-gray-800 mb-6">Formulario</h2>
                
                <form id="userForm" class="space-y-4">
                    <div>
                        <label class="block text-gray-700 font-semibold mb-2">Nombre</label>
                        <input type="text" name="name" id="nombre" placeholder="Ingresar nombre" 
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    
                    <div>
                        <label class="block text-gray-700 font-semibold mb-2">Apellido</label>
                        <input type="text" name="apellido" id="apellido" placeholder="Ingresar apellido" 
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    
                    <div>
                        <label class="block text-gray-700 font-semibold mb-2">Correo</label>
                        <input type="email" name="email" id="correo" placeholder="Ingresar correo" 
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    
                    <div>
                        <label class="block text-gray-700 font-semibold mb-2">Contraseña</label>
                        <input type="password" name="password" id="clave" placeholder="Ingresar contraseña" 
                            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    
                    <div class="flex gap-2">
                        <button type="submit" id="submitButton" class="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition duration-200">
                            Guardar
                        </button>
                        <button type="button" id="cancelButton" class="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition duration-200 hidden">
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>

            <!-- Lista de Usuarios -->
            <div class="bg-white p-8 rounded-lg shadow-lg">
                <h2 class="text-2xl font-bold text-gray-800 mb-6">Usuarios Registrados</h2>
                
                <div id="userList">
                    <div id="users" class="space-y-3 max-h-96 overflow-y-auto">
                        <!-- Los usuarios se cargarán aquí -->
                    </div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
```

---

### Paso 8: Crear el JavaScript

Edita `resources/js/app.js`:

```javascript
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
        card.className = 'bg-gray-50 p-4 rounded-lg border';
        card.innerHTML = `
            <div class="flex justify-between items-start gap-4">
                <div class="flex-1">
                    <h3 class="font-semibold text-gray-800">${user.name} ${user.apellido}</h3>
                    <p class="text-gray-600">${user.email}</p>
                    <p class="text-sm text-gray-500">ID: ${user.id}</p>
                </div>
                <div class="flex gap-2">
                    <button onclick="editUser(${user.id})" class="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-sm whitespace-nowrap">Editar</button>
                    <button onclick="deleteUser(${user.id})" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm whitespace-nowrap">Eliminar</button>
                </div>
            </div>
        `;
        usersContainer.appendChild(card);
    });
}

async function editUser(id) {
    try {
        const response = await fetch(`/api/users/${id}`);
        if (!response.ok) throw new Error('Error al cargar usuario');
        
        const user = await response.json();

        document.getElementById('nombre').value = user.name || '';
        document.getElementById('apellido').value = user.apellido || '';
        document.getElementById('correo').value = user.email || '';
        document.getElementById('clave').value = '';
        
        document.getElementById('submitButton').textContent = 'Actualizar';
        document.getElementById('cancelButton').classList.remove('hidden');
        
        editingUserId = id;
        document.getElementById('userForm').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        Swal.fire('Error', 'Error al cargar usuario', 'error');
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

                if (!response.ok) throw new Error('Error al eliminar usuario');

                Swal.fire('Eliminado', 'Usuario eliminado correctamente', 'success');
                await loadUsers();
            } catch (error) {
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

        if (!formData.name || !formData.apellido || !formData.email) {
            Swal.fire('Validación', 'Por favor completa todos los campos requeridos', 'warning');
            return;
        }

        try {
            if (editingUserId) {
                const response = await fetch(`/api/users/${editingUserId}`, {
                    method: 'PUT',
                    headers: getHeaders(),
                    body: JSON.stringify(formData),
                });

                if (!response.ok) throw new Error('Error al actualizar usuario');

                Swal.fire('Éxito', 'Usuario actualizado correctamente', 'success');
            } else {
                if (!formData.password) {
                    Swal.fire('Validación', 'La contraseña es requerida', 'warning');
                    return;
                }

                const response = await fetch('/api/users', {
                    method: 'POST',
                    headers: getHeaders(),
                    body: JSON.stringify(formData),
                });

                if (!response.ok) throw new Error('Error al crear usuario');

                Swal.fire('Éxito', 'Usuario creado correctamente', 'success');
            }

            resetForm();
            await loadUsers();
        } catch (error) {
            Swal.fire('Error', error.message, 'error');
        }
    });

    loadUsers();
});

window.editUser = editUser;
window.deleteUser = deleteUser;
```

---

### Paso 9: Instalar Dependencias Node.js

```bash
npm install
```

Esto instala Vite, Tailwind CSS y SweetAlert.

---

### Paso 10: Ejecutar el Proyecto

Necesitas **dos terminales abiertas simultáneamente**:

#### Terminal 1: Laravel Backend
```bash
php artisan serve
```
Verás: `Starting Laravel development server: http://127.0.0.1:8000`

#### Terminal 2: Vite Frontend
```bash
npm.cmd run dev    # En Windows
npm run dev        # En Mac/Linux
```
Verás: `VITE v8.0.0 ready in xxx ms`

Abre tu navegador en `http://localhost:8000`

---

## ✅ Funcionalidades del CRUD

| Operación | Cómo | Endpoint |
|-----------|------|----------|
| **Listar** | Se carga al iniciar | `GET /api/users` |
| **Crear** | Rellena formulario + Guardar | `POST /api/users` |
| **Editar** | Click "Editar" en usuario | `PUT /api/users/{id}` |
| **Eliminar** | Click "Eliminar" + Confirmar | `DELETE /api/users/{id}` |

---

## 📁 Estructura de Archivos

```
crud_prueba/
├── app/
│   ├── Http/
│   │   └── Controllers/
│   │       └── UserController.php        (5 métodos CRUD)
│   └── Models/
│       └── User.php                      (Modelo con apellido)
├── database/
│   └── migrations/
│       ├── *_create_users_table.php
│       ├── *_add_apellido_to_users_table.php
│       └── *_create_sessions_table.php
├── resources/
│   ├── js/
│   │   └── app.js                        (Lógica CRUD en JS)
│   └── views/
│       └── welcome.blade.php             (Formulario + Lista)
├── routes/
│   └── web.php                           (Rutas API)
├── .env                                  (Config BD)
└── package.json                          (Dependencias Node)
```

---

## 🔧 Tecnologías Usadas

- **Backend**: Laravel 11, PHP 8.1+, MySQL
- **Frontend**: JavaScript ES6, Tailwind CSS, Vite
- **Librerías**: SweetAlert2, Eloquent ORM
- **Herramientas**: Composer, npm, Node.js

---

## 🚨 Solución de Problemas

### Error: "Table sessions doesn't exist"

**Solución:**
```bash
php artisan migrate
```

### Error: "npm no es reconocido"

**Solución Windows:**
```powershell
npm.cmd install
npm.cmd run dev
```

### Error: "CSRF token mismatch"

**Verificar**: El token está en `<meta name="csrf-token">` y se envía en headers.

---

## 📝 Licencia

Este proyecto usa Laravel bajo licencia MIT.
<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework.

In addition, [Laracasts](https://laracasts.com) contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

You can also watch bite-sized lessons with real-world projects on [Laravel Learn](https://laravel.com/learn), where you will be guided through building a Laravel application from scratch while learning PHP fundamentals.

## Instalar Laravel y crear un proyecto nuevo

### Opción 1: Usar Composer directamente

```bash
composer create-project laravel/laravel nombre-del-proyecto
```

### Opción 2: Usar el instalador de Laravel

```bash
composer global require laravel/installer
laravel new nombre-del-proyecto
```

> Asegúrate de tener `composer` instalado en tu sistema antes de ejecutar estos comandos.

## Requisitos y validación de herramientas

Antes de crear el proyecto y trabajar con el frontend, valida que las siguientes herramientas estén instaladas:

```bash
php -v
composer -V
laravel -V
node -v
npm -v
```

- `php -v` muestra la versión de PHP.
- `composer -V` muestra la versión de Composer.
- `laravel -V` muestra la versión del instalador de Laravel.
- `node -v` muestra la versión de Node.js.
- `npm -v` muestra la versión de npm.

Si alguno de estos comandos no funciona, instala la herramienta correspondiente antes de continuar.

## Frontend con Node.js y Vite

Este proyecto usa Node.js para compilar y servir los activos frontend con Vite.

### Pasos para comenzar

1. Instala las dependencias de Node.js:

   ```bash
   npm install
   ```

2. Ejecuta el servidor de desarrollo de Vite:

   ```bash
   npm.cmd run dev
   ```

   Verás un output similar a:
   ```
   Scripts available in undefined via `npm run`:
     build
       vite build
     dev
       vite
   ```

   Luego Vite se iniciará y mostrará:
   ```
   VITE v8.0.0  ready in xxx ms

   ➜  Local:   http://localhost:5173/
   ➜  press h to show help
   ```

3. Asegúrate de que tu vista Blade incluya los assets de Vite, por ejemplo en `resources/views/welcome.blade.php`:

   ```blade
   @vite(['resources/css/app.css', 'resources/js/app.js'])
   ```

4. agrega tu código de frontend en `resources/js/app.js` y tus estilos en `resources/css/app.css`.

### Ejecutar el proyecto completo

Para que todo funcione, necesitas **dos terminales activas**:

1. **Terminal 1 - Laravel** (servidor backend):
   ```bash
   php artisan serve
   ```
   Muestra: `Starting Laravel development server: http://127.0.0.1:8000`

2. **Terminal 2 - Node.js/Vite** (compilación frontend):
   ```bash
   npm.cmd run dev
   ```
   Muestra: `VITE v8.0.0 ready in xxx ms ➜ Local: http://localhost:5173/`

**Ambas terminales deben estar corriendo simultáneamente**. Abre `http://localhost:8000` en tu navegador.

### Qué hace cada paso

- `npm install`: descarga `vite`, `laravel-vite-plugin`, `tailwindcss` y otras dependencias.
- `npm run dev`: arranca Vite y recompila automáticamente cuando modificas JS o CSS.
- `@vite([...])`: inyecta los archivos compilados en la plantilla Blade.

### Cómo funciona Node.js en el proyecto

Node.js y npm sirven para el **frontend** (no el backend de Laravel):

1. **npm instala herramientas**:
   - `vite`: compilador/empaquetador moderno
   - `laravel-vite-plugin`: integra Vite con Laravel
   - `tailwindcss`: framework CSS con clases como `space-y-4`, `bg-blue-500`

2. **Vite procesa Tailwind**:
   - Lee tu HTML y encuentra clases CSS (`space-y-4`, `bg-gray-100`, etc.)
   - Genera un archivo `app.css` solo con los estilos que usas
   - Compila automáticamente cuando cambias archivos

3. **@vite directive**:
   ```blade
   @vite(['resources/css/app.css', 'resources/js/app.js'])
   ```
   Inyecta el CSS compilado en la página

**Flujo**: npm instala → Vite compila → @vite inyecta → navegador renderiza con estilos

### Resolución de problemas

#### Error en PowerShell: "la ejecución de scripts está deshabilitada"

Si recibes un error como:
```
npm : No se puede cargar el archivo C:\Program Files\nodejs\npm.ps1 
porque la ejecución de scripts está deshabilitada en este sistema.
```

**Solución:** en PowerShell usa `npm.cmd` en lugar de `npm`:

```powershell
npm.cmd install
npm.cmd run dev
```

Alternativamente, puedes cambiar la política de ejecución en PowerShell (como administrador):

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force
```

O cambiar la terminal predeterminada de VS Code a `Command Prompt` en lugar de PowerShell.

## Agentic Development

Laravel's predictable structure and conventions make it ideal for AI coding agents like Claude Code, Cursor, and GitHub Copilot. Install [Laravel Boost](https://laravel.com/docs/ai) to supercharge your AI workflow:

```bash
composer require laravel/boost --dev

php artisan boost:install
```

Boost provides your agent 15+ tools and skills that help agents build Laravel applications while following best practices.

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
