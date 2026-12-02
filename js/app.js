// Array principal donde se guardan las solicitudes (objetos literales)
let solicitudes = [];

// Referencias a los elementos del DOM
const formulario = document.getElementById("formulario");
const inputCodigo = document.getElementById("codigo");
const inputNombre = document.getElementById("nombre");
const selectTipo = document.getElementById("tipo");
const inputHoras = document.getElementById("horas");
const inputNivel = document.getElementById("nivel");
const pMensaje = document.getElementById("mensaje");

const selectFiltro = document.getElementById("filtroPrioridad");
const inputBuscarCodigo = document.getElementById("buscarCodigo");
const btnBuscar = document.getElementById("btnBuscar");
const pResultadoBusqueda = document.getElementById("resultadoBusqueda");

const tablaSolicitudes = document.getElementById("cuerpoTabla");
const pListaEquipos = document.getElementById("listaNombres");

const spanTotalSolicitudes = document.getElementById("indTotal");
const spanPrioridadAlta = document.getElementById("indAlta");
const spanTotalHoras = document.getElementById("indHoras");
const spanCostoTotal = document.getElementById("indCosto");
const btnLimpiar = document.getElementById("btnLimpiar");

// Funciones auxiliares para mostrar/ocultar los bloques de mensaje (clase "oculto" del HTML)
// Muestra una alerta con SweetAlert2 (tipo: "success" o "error")
function mostrarMensaje(texto, tipo) {
    let titulo = "¡Listo!";
    if (tipo === "error") {
        titulo = "Oops...";
    }

    Swal.fire({
        icon: tipo,
        title: titulo,
        text: texto
    });
}

function ocultarMensaje() {
    pMensaje.textContent = "";
    pMensaje.classList.add("oculto");
}

function mostrarResultadoBusqueda(texto) {
    pResultadoBusqueda.textContent = texto;
    pResultadoBusqueda.classList.remove("oculto");
}

function ocultarResultadoBusqueda() {
    pResultadoBusqueda.textContent = "";
    pResultadoBusqueda.classList.add("oculto");
}

// 1. Función propia: devuelve el nombre del tipo y la tarifa por hora
function obtenerDatosEquipo(tipoCodigo) {
    if (tipoCodigo === "M01") {
        return { nombreTipo: "Computador de escritorio", tarifa: 30000 };
    } else if (tipoCodigo === "M02") {
        return { nombreTipo: "Computador portátil", tarifa: 35000 };
    } else if (tipoCodigo === "M03") {
        return { nombreTipo: "Impresora", tarifa: 25000 };
    } else if (tipoCodigo === "M04") {
        return { nombreTipo: "Equipo de red", tarifa: 40000 };
    } else if (tipoCodigo === "M05") {
        return { nombreTipo: "Servidor", tarifa: 60000 };
    }
    return null;
}

// 2. Función propia: determina la prioridad según el nivel de afectación (1 a 5)
function determinarPrioridad(nivel) {
    if (nivel === 1 || nivel === 2) {
        return "1/2 - Baja";
    } else if (nivel === 3) {
        return "3 - Media";
    } else {
        return "4/5 - Alta";
    }
}

// Convierte el valor del select de filtro al texto exacto de prioridad guardado
function obtenerTextoPrioridad(filtro) {
    if (filtro === "baja") {
        return "1/2 - Baja";
    } else if (filtro === "media") {
        return "3 - Media";
    } else if (filtro === "alta") {
        return "4/5 - Alta";
    }
    return null; // "todas"
}

// 3. Función propia: calcula el costo final (recargo del 15% si es prioridad Alta)
function calcularCosto(horas, tarifa, prioridad) {
    let costoBase = horas * tarifa;
    if (prioridad === "4/5 - Alta") {
        return costoBase * 1.15;
    } else {
        return costoBase;
    }
}

// Da formato de pesos colombianos: separador de miles y sin decimales (ej. $80.500)
function formatearPrecio(valor) {
    return "$" + Math.round(valor).toLocaleString("es-CO", {
        maximumFractionDigits: 0
    });
}

// 4. Función propia: valida los datos y registra la solicitud en el array
function registrarSolicitud() {
    let codigo = inputCodigo.value;
    let nombre = inputNombre.value;
    let tipo = selectTipo.value;
    let horas = Number(inputHoras.value);
    let nivel = Number(inputNivel.value);

    // Validar que los campos obligatorios tengan información
    if (codigo === "" || nombre === "" || tipo === "" || inputHoras.value === "" || inputNivel.value === "") {
        mostrarMensaje("Complete todos los campos obligatorios.", "error");
        return;
    }

    // Validar que las horas sean un número entero mayor que cero
    if (horas <= 0 || horas % 1 !== 0) {
        mostrarMensaje("Ingrese una cantidad de horas válida (entero mayor a 0).", "error");
        return;
    }

    // Validar que el nivel de afectación sea un entero entre 1 y 5
    if (nivel < 1 || nivel > 5 || nivel % 1 !== 0) {
        mostrarMensaje("El nivel de afectación debe ser un número entero entre 1 y 5.", "error");
        return;
    }

    // Evitar códigos duplicados usando find()
    let repetida = solicitudes.find(function (solicitud) {
        return solicitud.codigo === codigo;
    });

    if (repetida !== undefined) {
        mostrarMensaje("Ese código ya está registrado.", "error");
        return;
    }

    // Obtener tarifa, prioridad y costo final
    let datosEquipo = obtenerDatosEquipo(tipo);
    let prioridad = determinarPrioridad(nivel);
    let costoFinal = calcularCosto(horas, datosEquipo.tarifa, prioridad);

    // Crear objeto literal y agregarlo al array
    let nuevaSolicitud = {
        codigo: codigo,
        nombre: nombre,
        tipo: datosEquipo.nombreTipo,
        horas: horas,
        nivel: nivel,
        prioridad: prioridad,
        costoFinal: costoFinal
    };

    solicitudes.push(nuevaSolicitud);

    // Limpiar campos del formulario
    mostrarMensaje("Solicitud registrada con éxito.", "success");
    inputCodigo.value = "";
    inputNombre.value = "";
    selectTipo.value = "";
    inputHoras.value = "";
    inputNivel.value = "";

    // Actualizar tabla, lista de equipos y resumen
    mostrarSolicitudes();
    mostrarEquiposYResumen();
}

// 5. Función propia: filtra con filter() y dibuja las filas de la tabla (6 columnas) con ciclo for
function mostrarSolicitudes() {
    let filtro = selectFiltro.value;
    let prioridadFiltro = obtenerTextoPrioridad(filtro);

    let filtradas = solicitudes.filter(function (solicitud) {
        if (prioridadFiltro === null) {
            return true;
        } else {
            return solicitud.prioridad === prioridadFiltro;
        }
    });

    // El encabezado ya está en el HTML (thead), aquí solo se arman las filas del tbody
    let contenidoTabla = "";

    for (let i = 0; i < filtradas.length; i++) {
        let item = filtradas[i];
        let estiloPrioridad = "";

        if (item.prioridad === "4/5 - Alta") {
            estiloPrioridad = 'style="color: rgb(255, 0, 166); font-weight: bold;"';
        }

        contenidoTabla += `
            <tr>
                <td>${item.codigo}</td>
                <td>${item.nombre}</td>
                <td>${item.tipo}</td>
                <td>${item.horas}</td>
                <td ${estiloPrioridad}>${item.prioridad}</td>
                <td>${formatearPrecio(item.costoFinal)}</td>
            </tr>
        `;
    }

    tablaSolicitudes.innerHTML = contenidoTabla;
}

// 6. Función propia: usa map() para los nombres y ciclo for con acumuladores para el resumen
function mostrarEquiposYResumen() {
    // Obtener nuevo array con una tarjeta (HTML) por cada equipo usando map()
    let tarjetas = solicitudes.map(function (solicitud) {
        let claseAlta = "";
        if (solicitud.prioridad === "4/5 - Alta") {
            claseAlta = " prioridad-alta";
        }

        return `
            <div class="indicador tarjeta-equipo">
                <span>${solicitud.codigo}</span>
                <strong>${solicitud.nombre}</strong>
                <span class="etiqueta-prioridad${claseAlta}">${solicitud.prioridad}</span>
            </div>
        `;
    });

    if (tarjetas.length > 0) {
        pListaEquipos.innerHTML = tarjetas.join("");
    } else {
        pListaEquipos.innerHTML = "<p>No hay equipos registrados</p>";
    }

    // Acumuladores con ciclo for tradicional sobre todas las solicitudes
    let total = solicitudes.length;
    let alta = 0;
    let horasTotales = 0;
    let costoTotalGeneral = 0;

    for (let i = 0; i < solicitudes.length; i++) {
        if (solicitudes[i].prioridad === "4/5 - Alta") {
            alta++;
        }
        horasTotales += solicitudes[i].horas;
        costoTotalGeneral += solicitudes[i].costoFinal;
    }

    spanTotalSolicitudes.textContent = total;
    spanTotalHoras.textContent = horasTotales;
    spanPrioridadAlta.textContent = alta;
    spanCostoTotal.textContent = formatearPrecio(costoTotalGeneral);
}

// 7. Función propia: busca por código, por prioridad o por ambos
function buscarSolicitud() {
    let codigoBuscado = inputBuscarCodigo.value.trim();
    let prioridadFiltro = obtenerTextoPrioridad(selectFiltro.value);

    // Mantiene la tabla sincronizada con la prioridad elegida
    mostrarSolicitudes();

    // Sin código y sin prioridad: no hay nada que buscar
    if (codigoBuscado === "" && prioridadFiltro === null) {
        mostrarResultadoBusqueda("Ingrese un código o seleccione una prioridad para buscar.");
        return;
    }

    // Solo prioridad: se cuentan las solicitudes de esa prioridad
    if (codigoBuscado === "") {
        let porPrioridad = solicitudes.filter(function (solicitud) {
            return solicitud.prioridad === prioridadFiltro;
        });

        if (porPrioridad.length > 0) {
            mostrarResultadoBusqueda("Se encontraron " + porPrioridad.length + " solicitud(es) con prioridad " + prioridadFiltro + ".");
        } else {
            mostrarResultadoBusqueda("No hay solicitudes con prioridad " + prioridadFiltro + ".");
        }
        return;
    }

    // Con código (y opcionalmente prioridad)
    let encontrada = solicitudes.find(function (solicitud) {
        return solicitud.codigo === codigoBuscado &&
               (prioridadFiltro === null || solicitud.prioridad === prioridadFiltro);
    });

    if (encontrada !== undefined) {
        mostrarResultadoBusqueda(
            "Código: " + encontrada.codigo +
            " | Equipo: " + encontrada.nombre +
            " (" + encontrada.tipo + ")" +
            " | Horas: " + encontrada.horas +
            " | Nivel: " + encontrada.nivel +
            " | Prioridad: " + encontrada.prioridad +
            " | Costo: " + formatearPrecio(encontrada.costoFinal)
        );
    } else if (prioridadFiltro !== null) {
        mostrarResultadoBusqueda("No se encontró el código " + codigoBuscado + " con prioridad " + prioridadFiltro + ".");
    } else {
        mostrarResultadoBusqueda("No se encontró ninguna solicitud con el código " + codigoBuscado + ".");
    }
}

// 8. Función propia: limpia todas las solicitudes y reinicia la aplicación
function limpiarSolicitudes() {
    solicitudes = [];
    ocultarMensaje();
    ocultarResultadoBusqueda();
    inputBuscarCodigo.value = "";
    selectFiltro.value = "todas";
    mostrarSolicitudes();
    mostrarEquiposYResumen();
}

// Eventos mediante addEventListener()
// El botón es type="submit", por eso se escucha el submit del formulario y se evita que recargue la página
formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    registrarSolicitud();
});
selectFiltro.addEventListener("change", mostrarSolicitudes);
btnBuscar.addEventListener("click", buscarSolicitud);
btnLimpiar.addEventListener("click", limpiarSolicitudes);
