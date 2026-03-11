# Proyecto Cafetería UNAPEC - ISO605

Este proyecto contiene un sistema de autenticación con backend en .NET 8 Web API y frontend en Next.js 14.

## Estructura del Proyecto

```
Proyecto_ISO605/
├── backend/
│   └── CafeteriaUnapec.API/    # API .NET 8
└── frontend/
    └── cafeteria-unapec-front/ # Aplicación Next.js 14
```

## Requisitos Previos

- .NET 8 SDK
- Node.js 18 o superior
- SQL Server en localhost:1433
- Base de datos: CafeteriaUnapec con tabla Usuarios

### Estructura de la Tabla Usuarios

```sql
CREATE TABLE Usuarios (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Nombre NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) NOT NULL,
    Password NVARCHAR(100) NOT NULL,
    Rol NVARCHAR(50) NOT NULL
);

-- Ejemplo de usuario de prueba
INSERT INTO Usuarios (Nombre, Email, Password, Rol)
VALUES ('Admin', 'admin@unapec.edu.do', 'admin123', 'Administrador');
```

## Instalación y Ejecución

### Backend (.NET 8 API)

```bash
cd backend/CafeteriaUnapec.API
dotnet restore
dotnet run
```

El backend se ejecutará en: `http://localhost:5000`

### Frontend (Next.js 14)

```bash
cd frontend/cafeteria-unapec-front
npm install
npm run dev
```

El frontend se ejecutará en: `http://localhost:3000`

## Características

### Módulo de Autenticación

**Backend**
- Endpoint: `POST /api/auth/login`
- Validación de credenciales
- Respuestas:
  - 200: Login exitoso con datos del usuario
  - 401: Contraseña incorrecta
  - 404: Usuario no encontrado

**Frontend**
- Página de login: `/login`
- Página de dashboard: `/dashboard`
- Almacenamiento de sesión en localStorage
- Protección de rutas por rol

### Módulo de Gestión de Campus (Solo ADMIN)

**Backend Endpoints**
- `GET /api/campus` - Listar todos los campus
- `GET /api/campus/{id}` - Obtener campus por ID
- `POST /api/campus` - Crear nuevo campus
- `PUT /api/campus/{id}` - Actualizar campus
- `PATCH /api/campus/{id}/estado` - Cambiar estado (alta/baja)

**Frontend**
- Página de gestión: `/admin/campus`
- Tabla con listado de campus
- Modal para crear/editar campus
- Confirmación para cambiar estado
- Validaciones de formulario
- Solo accesible para usuarios con rol ADMIN

### Características Generales
- Conexión a SQL Server (localhost:1433)
- CORS habilitado para localhost:3000
- Estilos oscuros (bg-gray-950)
- Componentes shadcn/ui
- Backend usa Dapper para consultas SQL directas

## Configuración

### Backend - Connection String

Archivo: `backend/CafeteriaUnapec.API/appsettings.json`

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost,1433;Database=CafeteriaUnapec;User Id=sa;Password=Unapec123!;TrustServerCertificate=True;"
  }
}
```

### Frontend - API URL

Archivo: `frontend/cafeteria-unapec-front/app/api/auth/login/route.ts`

```typescript
const response = await fetch('http://localhost:5000/api/auth/login', {
  // ...
})
```

## Uso

1. Asegúrate de que SQL Server esté corriendo
2. Crea la base de datos y la tabla Usuarios
3. Inicia el backend (.NET)
4. Inicia el frontend (Next.js)
5. Accede a `http://localhost:3000/login`
6. Ingresa las credenciales de un usuario válido
7. Serás redirigido al dashboard

## Estructura de Base de Datos

### Tabla Usuarios (Autenticación)
Ya creada con la estructura anterior.

### Tabla Campus (Nuevo Módulo)
```sql
CREATE TABLE Campus (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Descripcion NVARCHAR(100) NOT NULL,
    Estado BIT NOT NULL DEFAULT 1
);
```

Para crear la tabla Campus, ejecuta el script ubicado en:
`backend/DB_Scripts/CreateCampusTable.sql`

## Tecnologías

- **Backend**: .NET 8, Dapper, Entity Framework Core, SQL Server
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui
- **UI Components**: Radix UI, Lucide Icons

## Acceso al Sistema

### Usuarios de Prueba
- **Admin**: admin@unapec.edu.do / admin123 (Rol: ADMIN)
- **Usuario**: user@unapec.edu.do / user123 (Rol: USER)

### Rutas Protegidas
- `/admin/campus` - Solo accesible para rol ADMIN
- `/dashboard` - Accesible para todos los usuarios autenticados
