# Red Social Backend - Node.js + Express + MySQL

Backend completo para una red social construido con Node.js, Express y MySQL.

## 🚀 Características

- ✅ Autenticación con JWT
- ✅ CRUD de usuarios
- ✅ CRUD de posts
- ✅ Base de datos MySQL
- ✅ Validación de datos
- ✅ Encriptación de contraseñas
- ✅ CORS habilitado

## 📋 Requisitos

- Node.js v14+
- MySQL 5.7+
- npm o yarn

## 🔧 Instalación

### 1. Clonar repositorio
```bash
git clone https://github.com/ichigonara69-cell/social-network-backend.git
cd social-network-backend
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno
```bash
cp .env.example .env
```

Edita `.env`:
```
PORT=3000
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=tu_contraseña
MYSQL_DATABASE=social_network
JWT_SECRET=tu_secreto_muy_largo
NODE_ENV=development
```

### 4. Crear base de datos
```bash
mysql -u root -p < database.sql
```

### 5. Iniciar servidor
```bash
npm run dev
```

El servidor estará en: `http://localhost:3000`

## 📚 Endpoints API

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión

### Posts
- `POST /api/posts` - Crear post
- `GET /api/posts` - Obtener todos los posts
- `GET /api/posts/:id` - Obtener post
- `PUT /api/posts/:id` - Actualizar post
- `DELETE /api/posts/:id` - Eliminar post

### Usuarios
- `GET /api/users/:id` - Obtener perfil
- `PUT /api/users/:id` - Actualizar perfil
- `GET /api/users/search/:query` - Buscar usuarios

## 🔐 Autenticación

Usa JWT en el header:
```
Authorization: Bearer <token>
```

## 📝 Licencia

MIT
