# Sistema web de seguimiento de mantenimiento

Proyecto final del curso de Programación con JavaScript, ADSO - CTMA, SENA.

## Integrantes

- Clara Estefania Morales Uribe
- Marisol Areiza Rodgers
- Yesica Hoyos Cataño

## Descripción

Es una aplicación web para una empresa de soporte tecnológico que necesita administrar las solicitudes de mantenimiento de los equipos de sus clientes. Permite registrar solicitudes, determinar su prioridad, calcular el costo estimado del servicio y consultar los registros, todo sin recargar la página.

Está hecha con HTML, CSS y JavaScript, sin frameworks. Para las alertas usamos la librería SweetAlert2.

## Estructura del proyecto

```
proyecto-final/
├── index.html
├── css/
│   └── estilos.css
├── js/
│   └── app.js
└── Readme.md
```

- `index.html`: estructura de la página.
- `css/estilos.css`: estilos de la interfaz, en tonos morados y lilas.
- `js/app.js`: lógica de la aplicación.

## Cómo ejecutarlo

Abrir `index.html` en el navegador. No requiere instalación ni servidor. Se necesita internet para cargar SweetAlert2.

## Distribución de la interfaz

```
Sistema de mantenimiento

Nueva solicitud
  Código | Nombre del equipo | Tipo de equipo
  Horas estimadas | Nivel de afectación | [Registrar solicitud]

Consultar solicitudes
  Prioridad: [Todas] | Buscar por código | [Buscar]
  Tabla: Código | Equipo | Tipo | Horas | Prioridad | Costo

Equipos registrados
  Tarjetas con el código, el nombre y la prioridad de cada equipo

Resumen general
  Solicitudes | Prioridad alta | Horas estimadas | Total
  [Limpiar registros]
```

## Flujo de la aplicación

1. El usuario llena el formulario de **Nueva solicitud** y da clic en "Registrar solicitud".
2. Se dispara el evento `submit`, que llama a `registrarSolicitud()`.
3. La función valida los datos. Si algo es inválido, muestra una alerta y se detiene.
4. Si todo está bien, obtiene la tarifa del tipo de equipo, determina la prioridad y calcula el costo final.
5. Crea un objeto literal con los datos y lo agrega al arreglo `solicitudes`.
6. Limpia el formulario y actualiza la tabla, la sección de equipos registrados y el resumen general.

## Funcionalidades

### Registro de solicitudes

Se ingresan el código, el nombre del equipo, el tipo de equipo, las horas estimadas y el nivel de afectación (1 a 5). Cada solicitud se guarda como un objeto literal dentro de un arreglo.

### Tarifas por tipo de equipo

| Tipo de equipo | Costo por hora |
|----------------|----------------|
| Computador de escritorio | $30.000 |
| Computador portátil | $35.000 |
| Impresora | $25.000 |
| Equipo de red | $40.000 |
| Servidor | $60.000 |

### Prioridad

| Nivel de afectación | Prioridad |
|---------------------|-----------|
| 1 y 2 | Baja |
| 3 | Media |
| 4 y 5 | Alta |

### Costo

El costo base es `Cb = horas × tarifa`. Si la prioridad es alta, el costo final es `Cb × 1.15`. En los demás casos el costo final es igual al costo base.

### Listado de solicitudes

La tabla muestra código, equipo, tipo, horas, prioridad y costo final. Se actualiza sola cada vez que se registra una solicitud. Las de prioridad alta se resaltan con otro color.

### Consultas con métodos de arrays

- **Filtrar por prioridad:** usa `filter()` para mostrar solo las solicitudes de la prioridad elegida (baja, media o alta). La opción "Todas" muestra todo.
- **Buscar por código:** usa `find()` para encontrar una solicitud y mostrar toda su información. Si no existe, muestra un mensaje informativo.
- **Equipos registrados:** usa `map()` para recorrer el arreglo y crear una tarjeta por cada equipo. Aparece justo debajo de la tabla de solicitudes.

Ninguna consulta modifica ni elimina datos del arreglo original.

### Resumen general

Con un ciclo `for` y acumuladores se calculan el total de solicitudes, la cantidad de prioridad alta, el total de horas y el costo total. Los indicadores siempre cuentan todas las solicitudes, sin importar el filtro seleccionado.

### Validaciones

- Los campos obligatorios no pueden estar vacíos.
- No se permiten códigos duplicados.
- Las horas deben ser un número entero mayor que cero.
- El nivel de afectación debe ser un número entero entre 1 y 5.
- Cuando algo es inválido se muestra un mensaje de error.

El botón **Limpiar registros** elimina todas las solicitudes y reinicia la aplicación.

## Funciones principales (`app.js`)

| Función | Responsabilidad |
|---------|-----------------|
| `obtenerDatosEquipo()` | Devuelve el nombre del tipo de equipo y su tarifa por hora |
| `determinarPrioridad()` | Devuelve la prioridad según el nivel de afectación |
| `calcularCosto()` | Calcula el costo final, con recargo si la prioridad es alta |
| `registrarSolicitud()` | Valida los datos y guarda la solicitud en el arreglo |
| `mostrarSolicitudes()` | Filtra con `filter()` y dibuja la tabla |
| `mostrarEquiposYResumen()` | Crea las tarjetas con `map()` y calcula los indicadores |
| `buscarSolicitud()` | Busca por código con `find()` |
| `limpiarSolicitudes()` | Borra los registros y reinicia la interfaz |

Los eventos se manejan con `addEventListener()`.

## Pruebas realizadas

| Código | Equipo | Tipo | Horas | Nivel | Costo final |
|--------|--------|------|-------|-------|-------------|
| M001 | Portátil oficina | Computador portátil | 2 | 4 | $80.500 |
| M002 | Impresora recepción | Impresora | 3 | 3 | $75.000 |
| M003 | Router principal | Equipo de red | 1 | 5 | $46.000 |
| M004 | Computador sala | Computador de escritorio | 2 | 1 | $60.000 |
| M005 | Servidor central | Servidor | 4 | 4 | $276.000 |

Resultado del resumen general con esos cinco registros:

| Indicador | Resultado |
|-----------|-----------|
| Total de solicitudes | 5 |
| Solicitudes de prioridad alta | 3 |
| Total de horas estimadas | 12 |
| Costo total estimado | $537.500 |

También probamos filtrar por prioridad alta, buscar el código M003, buscar un código que no existe, registrar un código duplicado, ingresar horas no válidas y limpiar todos los registros.

## Limitaciones

Los datos se guardan solo en memoria. Si se recarga la página, se pierden, porque el proyecto no usa almacenamiento persistente.
