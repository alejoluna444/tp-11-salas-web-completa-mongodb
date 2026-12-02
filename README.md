# TP 11 - Salas: reemplazo completo de reservas desde la web

Aplicación web para gestionar reservas de salas de estudio mediante Node.js, Express y MongoDB Atlas.

El proyecto permite crear, consultar y editar reservas. Incorpora persistencia en MongoDB, validaciones y reemplazo completo de los datos de una reserva desde un formulario web y mediante el método PUT de la API.

También conserva las consultas del TP10: filtros, ordenamiento, paginación y proyección de campos.

## Tecnologías utilizadas

- Node.js
- Express
- MongoDB
- EJS
- express-ejs-layouts
- Morgan
- dotenv
- ESLint
- Prettier

## Instalación

Clonar el repositorio e instalar las dependencias:

```bash
npm ci
```

## Configuración

Crear un archivo `.env` en la raíz del proyecto tomando como referencia `.env.example`.

Configurar las siguientes variables:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=TU_URI_DE_MONGODB_ATLAS
```

Reemplazar `TU_URI_DE_MONGODB_ATLAS` por la cadena de conexión correspondiente a MongoDB Atlas.

La aplicación utiliza la base de datos `reservas_salas_u11` y la colección `reservas`.

Para comprobar la conexión con MongoDB Atlas:

```bash
node --env-file=.env scripts/comprobar-conexion.js
```

**Importante:** El archivo `.env` contiene información privada y no debe subirse a GitHub.

## Ejecución

Iniciar el servidor:

```bash
node --env-file=.env src/index.js
```

La aplicación queda disponible en:

http://localhost:3000

## Funcionamiento web

La aplicación permite:

- Consultar la página de inicio.
- Listar las reservas.
- Crear nuevas reservas.
- Consultar el detalle de una reserva.
- Abrir el formulario de edición de una reserva.
- Modificar los siete campos de una reserva mediante reemplazo completo.
- Cancelar una edición sin guardar los cambios.

### Edición de reservas

Para editar una reserva se utiliza:

| Método | Ruta | Función |
|---|---|---|
| GET | `/reservas/:id/editar` | Mostrar el formulario con los datos actuales |
| POST | `/reservas/:id/editar` | Validar y reemplazar todos los datos de la reserva |

El formulario carga los siete campos actuales:

- `estudiante`
- `email`
- `sala`
- `fecha`
- `turno`
- `personas`
- `estado`

Al guardar, se validan los datos y se utiliza el servicio `reemplazar`, que realiza el reemplazo completo en MongoDB.

Si la operación es exitosa, la aplicación responde con una redirección HTTP **303** hacia `/reservas`.

Si los datos son inválidos, responde con HTTP **400** y vuelve a mostrar el formulario conservando los valores ingresados y el mensaje de error.

Si el identificador no tiene un formato válido, responde con HTTP **400**. Si tiene un formato válido pero la reserva no existe, responde con HTTP **404**.

El enlace Cancelar vuelve al listado sin guardar los cambios.

## Endpoints de la API

La API conserva las operaciones disponibles para las reservas.

| Método | Endpoint | Función |
|---|---|---|
| GET | `/api/reservas` | Consultar reservas |
| GET | `/api/reservas/:id` | Buscar una reserva por ID |
| POST | `/api/reservas` | Crear una reserva |
| PUT | `/api/reservas/:id` | Reemplazar completamente una reserva |
| PATCH | `/api/reservas/:id` | Modificar parcialmente una reserva |
| DELETE | `/api/reservas/:id` | Eliminar una reserva |

### Reemplazo completo mediante PUT

El endpoint `PUT /api/reservas/:id` reemplaza todos los datos de una reserva existente.

Se deben enviar los siete campos obligatorios:

```json
{
  "estudiante": "Ana Ejemplo",
  "email": "ana@example.com",
  "sala": "Sala Norte",
  "fecha": "2026-11-04",
  "turno": "Mañana",
  "personas": 3,
  "estado": "pendiente"
}
```

La operación conserva el identificador original de la reserva.

Si falta algún campo o los datos no son válidos, devuelve HTTP **400** y no realiza el reemplazo.

## Consultas de reservas

El endpoint `GET /api/reservas` permite realizar consultas utilizando parámetros.

### Filtro por sala

El parámetro `sala` permite consultar las reservas de una sala determinada.

Salas disponibles:

- `Sala Norte`
- `Sala Sur`
- `Sala Multimedia`

Ejemplo:

```http
GET /api/reservas?sala=Sala%20Norte
```

### Ordenamiento

El parámetro `orden` permite establecer el criterio de ordenamiento.

| Valor | Orden |
|---|---|
| `estudiante` | Alfabético por nombre del estudiante |
| `personas-asc` | Cantidad de personas de menor a mayor |
| `personas-desc` | Cantidad de personas de mayor a menor |

Si no se especifica, se utiliza `estudiante` como orden predeterminado.

Ejemplo:

```http
GET /api/reservas?orden=personas-desc
```

### Paginación

La API permite dividir los resultados en páginas.

| Parámetro | Descripción | Valor predeterminado | Rango permitido |
|---|---|---|---|
| `pagina` | Número de página solicitada | 1 | 1 a 1000 |
| `limite` | Cantidad de reservas por página | 2 | 1 a 20 |

Ejemplo:

```http
GET /api/reservas?pagina=2&limite=3
```

### Combinación de consultas

Los parámetros pueden combinarse para realizar consultas más específicas.

Ejemplo:

```http
GET /api/reservas?sala=Sala%20Norte&orden=personas-desc&pagina=1&limite=2
```

### Proyección de campos

La consulta utiliza una proyección de MongoDB para recuperar solamente los campos necesarios:

- `estudiante`
- `email`
- `sala`
- `fecha`
- `turno`
- `personas`
- `estado`

El identificador de MongoDB se conserva internamente para generar el campo público `id`.

La respuesta no expone `_id` ni `__v`.

### Formato de respuesta

La consulta devuelve un objeto JSON con los resultados y los datos de paginación.

Ejemplo:

```json
{
  "datos": [
    {
      "id": "identificador",
      "estudiante": "Ana Ejemplo",
      "email": "ana@example.com",
      "sala": "Sala Norte",
      "fecha": "2026-11-04",
      "turno": "Mañana",
      "personas": 2,
      "estado": "pendiente"
    }
  ],
  "pagina": 1,
  "limite": 2,
  "total": 6,
  "paginas": 3
}
```

### Validaciones de consultas

La API valida los parámetros recibidos:

- Solamente acepta `sala`, `orden`, `pagina` y `limite`.
- No permite parámetros repetidos.
- Verifica que la sala sea válida.
- Verifica que el ordenamiento sea una opción permitida.
- Comprueba que la página y el límite sean números enteros.
- Controla los rangos permitidos para la página y el límite.

Cuando los parámetros no son válidos, devuelve HTTP 400.

## Datos de una reserva

Una reserva contiene los siguientes campos:

- `estudiante`: nombre del estudiante.
- `email`: correo electrónico.
- `sala`: sala seleccionada.
- `fecha`: fecha de la reserva.
- `turno`: turno seleccionado.
- `personas`: cantidad de personas.
- `estado`: estado de la reserva.

## Validaciones de reservas

El sistema controla:

- Que los campos obligatorios estén completos.
- Que el email contenga `@`.
- Que la sala seleccionada sea válida.
- Que el turno sea válido.
- Que la cantidad de personas sea un número entero entre 1 y 6.
- Que el estado sea `pendiente` o `confirmada`.
- Que no se envíen campos adicionales no permitidos en el formulario de edición.

## Persistencia de datos

Las reservas se almacenan en MongoDB Atlas mediante el paquete `mongodb`.

Los datos permanecen guardados aunque se detenga y vuelva a iniciar el servidor.

## Comandos disponibles

```bash
npm start
npm run format
npm run format:check
npm run lint
npm run check
```

El comando `npm run check` permite verificar el formato del código y ejecutar ESLint.

## Pruebas realizadas

Se verificaron las siguientes operaciones:

- Apertura del formulario con los siete campos precargados.
- Reemplazo completo desde la web.
- Redirección HTTP 303 después de guardar.
- Cancelación de una edición sin guardar cambios.
- Validación de formularios incorrectos y conservación de los valores ingresados.
- Reemplazo completo mediante PUT.
- Rechazo de un PUT incompleto con HTTP 400.
- Identificador inválido con HTTP 400.
- Reserva inexistente con HTTP 404.
- Persistencia de los datos después de reiniciar el servidor.
- Comprobación de formato y lint mediante `npm run check`.
