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
            <!-- Contenedor del Formulario -->
            <div class="bg-white p-8 rounded-lg shadow-lg">
                <h2 class="text-2xl font-bold text-gray-800 mb-6">Formulario</h2>
                
                <form id="userForm" class="space-y-4">
                    <div>
                        <label class="block text-gray-700 font-semibold mb-2">Nombre</label>
                        <input type="text" name="name" id="nombre" placeholder="Ingresar nombre" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    
                    <div>
                        <label class="block text-gray-700 font-semibold mb-2">Apellido</label>
                        <input type="text" name="apellido" id="apellido" placeholder="Ingresar apellido" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    
                    <div>
                        <label class="block text-gray-700 font-semibold mb-2">Correo</label>
                        <input type="email" name="email" id="correo" placeholder="Ingresar correo" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    
                    <div>
                        <label class="block text-gray-700 font-semibold mb-2">Contraseña</label>
                        <input type="password" name="password" id="clave" placeholder="Ingresar contraseña" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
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

            <!-- Contenedor de la Lista de Usuarios -->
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