# Ecommerce Bazar - API REST

Backend base URL: `http://localhost:{PORT}` (configurable via `PORT_LOCAL` env)

---

## Roles

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/roles` | Listar todos los roles |
| GET | `/api/roles/{id}` | Obtener rol por ID |
| POST | `/api/roles` | Crear rol |
| PUT | `/api/roles/{id}` | Actualizar rol |
| DELETE | `/api/roles/{id}` | Eliminar rol |

**POST /api/roles**
```json
{ "name": "STAFF", "label": "Staff" }
```

---

## Permisos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/permissions` | Listar todos los permisos |
| GET | `/api/permissions/{id}` | Obtener permiso por ID |
| POST | `/api/permissions` | Crear permiso |
| PUT | `/api/permissions/{id}/roles` | Asignar roles a un permiso |
| DELETE | `/api/permissions/{id}` | Eliminar permiso |

**POST /api/permissions**
```json
{ "key": "products:create" }
```

**PUT /api/permissions/{id}/roles**
```json
{ "key": "products:create", "roleIds": ["uuid1", "uuid2"] }
```

---

## Usuarios

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/users` | Listar todos los usuarios |
| GET | `/api/users/{id}` | Obtener usuario por ID |
| GET | `/api/users/email/{email}` | Obtener usuario por email |
| POST | `/api/users` | Crear usuario |
| PUT | `/api/users/{id}` | Actualizar usuario |
| DELETE | `/api/users/{id}` | Eliminar usuario |

**POST /api/users**
```json
{
  "name": "Juan Perez",
  "email": "juan@mail.com",
  "password": "123456",
  "roleName": "CUSTOMER",
  "avatar": "https://...",
  "phone": "123456789",
  "address": "Calle 123"
}
```

**PUT /api/users/{id}**
```json
{ "name": "Juan Updated", "phone": "987654321" }
```

---

## Categorías

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/categories` | Listar todas las categorías |
| GET | `/api/categories/{id}` | Obtener categoría por ID |
| GET | `/api/categories/slug/{slug}` | Obtener categoría por slug |
| POST | `/api/categories` | Crear categoría |
| PUT | `/api/categories/{id}` | Actualizar categoría |
| DELETE | `/api/categories/{id}` | Eliminar categoría |

**POST /api/categories**
```json
{
  "name": "Electrónica",
  "slug": "electronica",
  "icon": "laptop",
  "description": "Productos electrónicos"
}
```

---

## Descuentos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/discounts` | Listar todos los descuentos |
| GET | `/api/discounts/{id}` | Obtener descuento por ID |
| GET | `/api/discounts/code/{code}` | Obtener descuento por código |
| POST | `/api/discounts` | Crear descuento |
| PUT | `/api/discounts/{id}` | Actualizar descuento |
| DELETE | `/api/discounts/{id}` | Eliminar descuento |

**POST /api/discounts**
```json
{
  "code": "VERANO20",
  "percentage": 20,
  "active": true,
  "validUntil": "2026-12-31T23:59:59",
  "description": "20% off verano"
}
```

---

## Productos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/products` | Listar todos los productos |
| GET | `/api/products/{id}` | Obtener producto por ID |
| GET | `/api/products/slug/{slug}` | Obtener producto por slug |
| GET | `/api/products/category/{categoryId}` | Productos por categoría |
| GET | `/api/products/featured` | Productos destacados |
| GET | `/api/products/search?q=texto` | Buscar productos por nombre |
| POST | `/api/products` | Crear producto |
| PUT | `/api/products/{id}` | Actualizar producto |
| DELETE | `/api/products/{id}` | Eliminar producto |

**POST /api/products**
```json
{
  "name": "Auriculares Bluetooth",
  "slug": "auriculares-bluetooth",
  "categoryId": "uuid-de-categoria",
  "price": 49.99,
  "discountId": null,
  "stock": 100,
  "brand": "Sony",
  "sku": "SONY-BT-001",
  "description": "Auriculares inalámbricos...",
  "featured": true,
  "images": ["https://img1.jpg", "https://img2.jpg"],
  "tags": ["audio", "bluetooth", "sony"]
}
```

---

## Órdenes

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/orders` | Listar todas las órdenes |
| GET | `/api/orders/{id}` | Obtener orden por ID |
| GET | `/api/orders/user/{userId}` | Órdenes de un usuario |
| POST | `/api/orders` | Crear orden |
| PUT | `/api/orders/{id}/status` | Actualizar estado de orden |
| DELETE | `/api/orders/{id}` | Eliminar orden |

**POST /api/orders**
```json
{
  "userId": "uuid-de-usuario",
  "paymentMethod": "credit_card",
  "shippingAddress": "Calle 123, Ciudad",
  "items": [
    { "productId": "uuid-producto", "quantity": 2 }
  ]
}
```

**PUT /api/orders/{id}/status**
```json
{ "status": "shipped" }
```

Estados válidos: `PENDING`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`

---

## Reseñas

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/reviews/product/{productId}` | Reseñas de un producto |
| GET | `/api/reviews/user/{userId}` | Reseñas de un usuario |
| POST | `/api/reviews` | Crear reseña |
| DELETE | `/api/reviews/{id}` | Eliminar reseña |

**POST /api/reviews**
```json
{
  "productId": "uuid-producto",
  "userId": "uuid-usuario",
  "rating": 5,
  "comment": "Excelente producto!"
}
```

---

## Favoritos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/favorites/user/{userId}` | Favoritos de un usuario |
| POST | `/api/favorites/toggle` | Agregar/quitar favorito (toggle) |

**POST /api/favorites/toggle**
```json
{ "userId": "uuid-usuario", "productId": "uuid-producto" }
```
> Si ya existe el favorito lo elimina (devuelve 204), si no existe lo crea (devuelve 200 con el objeto).

---

## Notificaciones

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/notifications/user/{userId}` | Notificaciones de un usuario |
| GET | `/api/notifications/user/{userId}/unread` | Notificaciones no leídas |
| GET | `/api/notifications/user/{userId}/unread/count` | Contador de no leídas |
| POST | `/api/notifications` | Crear notificación |
| PUT | `/api/notifications/{id}/read` | Marcar como leída |
| PUT | `/api/notifications/user/{userId}/read-all` | Marcar todas como leídas |

**POST /api/notifications**
```json
{
  "userId": "uuid-usuario",
  "title": "Pedido enviado",
  "message": "Tu pedido #123 ha sido enviado"
}
```

---

## Auditoría

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/audit-logs` | Listar todos los logs |
| GET | `/api/audit-logs/user/{userId}` | Logs de un usuario |

---

## Configuración

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/settings` | Obtener configuración de la tienda |
| PUT | `/api/settings` | Actualizar configuración |

**PUT /api/settings**
```json
{
  "storeName": "Mi Bazar",
  "currency": "ARS",
  "city": "Buenos Aires",
  "country": "Argentina",
  "email": "tienda@mail.com",
  "phone": "123456789",
  "address": "Av. Siempre Viva 123"
}
```

---

## Variables de entorno requeridas

```
PORT_LOCAL=8080
DB_URL=jdbc:mysql://localhost:3306/ecommercebazar
DB_USER=root
DB_PASSWORD=yourpassword
```
