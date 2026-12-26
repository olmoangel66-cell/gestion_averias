console.log("INDEX.JS CARGADO");

const API_URL = "https://gestion-averias-api.onrender.com";

const contenedorFabricas =
    document.getElementById("contenedor-fabricas");

const contenedorSecciones =
    document.getElementById("contenedor-secciones");

const contenedorMaquinas =
    document.getElementById("contenedor-maquinas");

const inputCodigo =
    document.getElementById("codigoHMI");

const inputMensaje =
    document.getElementById("mensajeHMI");

const resultadosHMI =
    document.getElementById("resultadosHMI");

let mensajesHMI = [];
let mensajeHMISeleccionado = null;
let cargaMensajesHMI = 0;

let fabricaSeleccionada = null;
let seccionSeleccionada = null;
let maquinaSeleccionada = null;

let maquinasFabrica = [];
let relacionesSecciones = [];


const seccionAveriaActiva =
    document.getElementById("seccionAveriaActiva");

const contenedorAveriaActiva =
    document.getElementById("averiasActivasMaquina");

const btnCierreProduccion =
    document.getElementById("btnCierreProduccion");

const btnCierreMantenimiento =
    document.getElementById("btnCierreMantenimiento");

const btnFinalizarAveria =
    document.getElementById("btnFinalizarAveria");

let averiaActiva = null;
let cerradaPorSeleccionada = null;
let consultaAveriaActual = 0;

// Obtener token de Supabase
async function obtenerToken() {

    const { data, error } =
        await window.supabaseClient.auth.getSession();

    if (error || !data.session) {
        throw new Error("No hay sesión activa en Supabase");
    }

    return data.session.access_token;
}


// Cargar fábricas
async function cargarFabricas() {

    contenedorFabricas.textContent = "Cargando fábricas...";

    try {

        const token = await obtenerToken();

        const response = await fetch(
            `${API_URL}/api/factories`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const fabricas = await response.json();

        contenedorFabricas.replaceChildren();

        fabricas.forEach(fabrica => {

            const tarjeta = document.createElement("button");

            tarjeta.type = "button";
            tarjeta.className = "select-card";
            tarjeta.textContent = fabrica.name;

            tarjeta.addEventListener("click", async () => {

                fabricaSeleccionada = fabrica;
                seccionSeleccionada = null;
                maquinaSeleccionada = null;
                consultarAveriaActiva();  //Esto evita que se sigan mostrando los datos de la máquina anterior.
                
                // Limpiar mensajes de la máquina anterior
                cargaMensajesHMI++;
                mensajesHMI = [];
                mensajeHMISeleccionado = null;

                resultadosHMI.replaceChildren();
                resultadosHMI.style.display = "none";

                contenedorFabricas
                    .querySelectorAll(".select-card")
                    .forEach(card =>
                        card.classList.remove("selected")
                    );

                tarjeta.classList.add("selected");

                contenedorMaquinas.textContent =
                    "Cargando máquinas...";


                busquedaHMI++;
                inputCodigo.value = "";
                inputMensaje.value = "";

                await cargarMaquinas(fabrica._id);
                await cargarSecciones();

            });

            contenedorFabricas.appendChild(tarjeta);

        });

    } catch (error) {

        console.error("Error cargando fábricas:", error);

        contenedorFabricas.textContent =
            "No se pudieron cargar las fábricas.";

    }

}


// Cargar máquinas de una fábrica
async function cargarMaquinas(fabricaId) {

    try {

        const token = await obtenerToken();

        const response = await fetch(
            `${API_URL}/api/machines?factoryId=${encodeURIComponent(fabricaId)}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        maquinasFabrica = await response.json();

        mostrarMaquinasFiltradas();

    } catch (error) {

        console.error("Error cargando máquinas:", error);

        contenedorMaquinas.textContent =
            "No se pudieron cargar las máquinas.";

    }

}


// Cargar secciones y relaciones desde Supabase
async function cargarSecciones() {

    contenedorSecciones.textContent = "Cargando secciones...";

    try {

        const [resultadoSecciones, resultadoRelaciones] =
            await Promise.all([

                window.supabaseClient
                    .from("secciones")
                    .select("id, nombre")
                    .eq("activa", true)
                    .order("nombre"),

                window.supabaseClient
                    .from("maquinas_secciones")
                    .select("maquina_mongo_id, seccion_id")

            ]);

        console.log("SECCIONES:", resultadoSecciones);
        console.log("RELACIONES:", resultadoRelaciones);

        if (resultadoSecciones.error) {
            throw resultadoSecciones.error;
        }

        if (resultadoRelaciones.error) {
            throw resultadoRelaciones.error;
        }

        relacionesSecciones = resultadoRelaciones.data;

        contenedorSecciones.replaceChildren();

        // Tarjeta para mostrar todas las máquinas
        crearTarjetaSeccion("Todas", null);

        resultadoSecciones.data.forEach(seccion => {

            crearTarjetaSeccion(
                seccion.nombre,
                seccion.id
            );

        });

    } catch (error) {

        console.error("Error cargando secciones:", error);

        contenedorSecciones.textContent =
            "No se pudieron cargar las secciones.";

    }

}

//Crear tarjeta de sección
function crearTarjetaSeccion(nombre, id) {

    const tarjeta = document.createElement("button");

    tarjeta.type = "button";
    tarjeta.className = "select-card";
    tarjeta.textContent = nombre;

    tarjeta.addEventListener("click", async () => {

        seccionSeleccionada = id;
        maquinaSeleccionada = null;
        consultarAveriaActiva(); //Esto evita que se sigan mostrando los datos de la máquina anterior.

        // Limpiar mensajes de la máquina anterior
        cargaMensajesHMI++;
        mensajesHMI = [];
        mensajeHMISeleccionado = null;

        resultadosHMI.replaceChildren();
        resultadosHMI.style.display = "none";

        busquedaHMI++;
        inputCodigo.value = "";
        inputMensaje.value = "";

        contenedorSecciones
            .querySelectorAll(".select-card")
            .forEach(card =>
                card.classList.remove("selected")
            );

        tarjeta.classList.add("selected");

        mostrarMaquinasFiltradas();

    });

    contenedorSecciones.appendChild(tarjeta);

}

// Mostrar máquinas según la sección seleccionada
function mostrarMaquinasFiltradas() {

    let maquinas = maquinasFabrica;

    if (seccionSeleccionada !== null) {

        const idsMaquinas = relacionesSecciones
            .filter(relacion =>
                relacion.seccion_id === seccionSeleccionada
            )
            .map(relacion =>
                relacion.maquina_mongo_id
            );

        maquinas = maquinasFabrica.filter(maquina =>
            idsMaquinas.includes(maquina._id)
        );

    }

    contenedorMaquinas.replaceChildren();

    if (maquinas.length === 0) {
        contenedorMaquinas.textContent =
            "No hay máquinas en esta sección.";
        return;
    }

    maquinas.forEach(maquina => {

        const tarjeta = document.createElement("button");

        tarjeta.type = "button";
        tarjeta.className = "select-card";
        tarjeta.textContent = maquina.name;

        tarjeta.addEventListener("click", async () => {

            maquinaSeleccionada = maquina;

            contenedorMaquinas
                .querySelectorAll(".select-card")
                .forEach(card =>
                    card.classList.remove("selected")
                );

            tarjeta.classList.add("selected");

            busquedaHMI++;
            inputCodigo.value = "";
            inputMensaje.value = "";
            await consultarAveriaActiva();

            // Limpiar selección HMI anterior
            mensajeHMISeleccionado = null;

            // Cargar mensajes de la nueva máquina
            await cargarMensajesHMI();

        });

        contenedorMaquinas.appendChild(tarjeta);

    });

}



//consultar avería activa de la máquina seleccionada
async function consultarAveriaActiva() {

    const consultaActual = ++consultaAveriaActual;
    const maquinaId = maquinaSeleccionada?._id;

    averiaActiva = null;
    cerradaPorSeleccionada = null;

    seccionAveriaActiva.style.display = "none";

    const seccionNuevaAveria =
        document.getElementById("seccionNuevaAveria");

    seccionNuevaAveria.style.display = "none";

    contenedorAveriaActiva.replaceChildren();

    btnAbrirAveria.disabled = true;

    btnCierreProduccion.classList.remove("selected");
    btnCierreMantenimiento.classList.remove("selected");

    if (!maquinaId) return;

    try {

        const { data, error } =
            await window.supabaseClient
                .from("averias")
                .select("id, codigo_hmi, mensaje_hmi, comentarios, fecha_apertura")
                .eq("maquina_mongo_id", maquinaId)
                .eq("estado", "abierta")
                .order("fecha_apertura", { ascending: false })
                .limit(1)
                .maybeSingle();

        if (
            consultaActual !== consultaAveriaActual ||
            maquinaSeleccionada?._id !== maquinaId
        ) return;

        if (error) throw error;

        averiaActiva = data;

        if (data) {

            seccionAveriaActiva.style.display = "block";

            const fecha = new Date(data.fecha_apertura);

            contenedorAveriaActiva.replaceChildren();

            const tarjeta = document.createElement("div");
            tarjeta.className = "averia-detalle";

            function agregarDato(titulo, valor, clase = "") {

                const campo = document.createElement("div");
                campo.className = "averia-campo " + clase;

                const etiqueta = document.createElement("div");
                etiqueta.className = "averia-etiqueta";
                etiqueta.textContent = titulo;

                const contenido = document.createElement("div");
                contenido.className = "averia-valor";
                contenido.textContent = valor;

                campo.appendChild(etiqueta);
                campo.appendChild(contenido);

                tarjeta.appendChild(campo);

            }

            agregarDato(
                "CÓDIGO HMI",
                data.codigo_hmi ?? "Sin código"
            );

            agregarDato(
                "DESCRIPCIÓN DE LA AVERÍA",
                data.mensaje_hmi,
                "averia-descripcion"
            );

            // FECHA Y HORA DE APERTURA

            agregarDato(
                "FECHA Y HORA DE APERTURA",
                fecha.toLocaleString("es-ES")
            );

            // CALCULAR TIEMPO TRANSCURRIDO

            const minutosTranscurridos = Math.max(
                0,
                Math.floor((Date.now() - fecha.getTime()) / 60000)
            );

            const horas = Math.floor(minutosTranscurridos / 60);
            const minutos = minutosTranscurridos % 60;

            // MOSTRAR TIEMPO TRANSCURRIDO

            agregarDato(
                "TIEMPO TRANSCURRIDO",
                `${horas} h ${minutos} min`
            );

            agregarDato(
                "COMENTARIOS DEL OPERARIO",
                data.comentarios || "Sin comentarios",
                "averia-comentarios"
            );

            contenedorAveriaActiva.appendChild(tarjeta);

            contenedorAveriaActiva.style.whiteSpace = "pre-line";

        } else {

            seccionNuevaAveria.style.display = "block";
            btnAbrirAveria.disabled = false;

        }

    } catch (error) {

        console.error("Error consultando avería activa:", error);

        alert("No se ha podido consultar el estado de la máquina");

    }

}

// ========================================
// SELECCIONAR QUIÉN FINALIZA
// ========================================

function seleccionarCierre(origen) {

    if (!averiaActiva) return;

    cerradaPorSeleccionada = origen;

    btnCierreProduccion.classList.toggle(
        "selected",
        origen === "PRODUCCION"
    );

    btnCierreMantenimiento.classList.toggle(
        "selected",
        origen === "MANTENIMIENTO"
    );

}

// ========================================
// FINALIZAR AVERÍA
// ========================================

btnFinalizarAveria.addEventListener("click", async () => {

    if (!averiaActiva) {
        alert("No hay ninguna avería activa para finalizar");
        return;
    }

    if (!cerradaPorSeleccionada) {
        alert("Selecciona PRODUCCIÓN o MANTENIMIENTO para finalizar la avería");
        return;
    }

    const idAveria = averiaActiva.id;

    if (!confirm("¿Confirmas que la máquina vuelve a funcionar?")) {
        return;
    }

    btnFinalizarAveria.disabled = true;

    try {

        const { data, error } =
            await window.supabaseClient
                .from("averias")
                .update({
                    estado: "pendiente_informe",
                    fecha_cierre: new Date().toISOString(),
                    cerrada_por: cerradaPorSeleccionada
                })
                .eq("id", idAveria)
                .eq("estado", "abierta")
                .select("id");

        if (error) throw error;

        if (!data || data.length === 0) {
            throw new Error("La avería ya no estaba abierta");
        }

        // alert("✅ Avería finalizada correctamente");

        await consultarAveriaActiva();

    } catch (error) {

        console.error("Error finalizando avería:", error);

        alert("No se ha podido finalizar la avería");

        await consultarAveriaActiva();

    }

});

// ========================================
// CANCELAR AVERÍA
// ========================================

const btnCancelarAveria =
    document.getElementById("btnCancelarAveria");

btnCancelarAveria.addEventListener("click", async () => {

    if (!averiaActiva) return;

    if (!confirm("¿Seguro que quieres cancelar esta avería?")) {
        return;
    }

    const idAveria = averiaActiva.id;

    btnCancelarAveria.disabled = true;

    try {

        const { data, error } =
            await window.supabaseClient
                .from("averias")
                .update({
                    estado: "cancelada"
                })
                .eq("id", idAveria)
                .eq("estado", "abierta")
                .select("id");

        if (error) throw error;

        if (!data || data.length === 0) {
            throw new Error("La avería ya no estaba abierta");
        }

        alert("Avería cancelada correctamente");

        await consultarAveriaActiva();

    } catch (error) {

        console.error("Error cancelando avería:", error);

        alert("No se ha podido cancelar la avería");

    } finally {

        btnCancelarAveria.disabled = false;

    }

});



btnCierreProduccion.addEventListener("click", () => {
    seleccionarCierre("PRODUCCION");
});

btnCierreMantenimiento.addEventListener("click", () => {
    seleccionarCierre("MANTENIMIENTO");
});


// CARGAR MENSAJES HMI DE LA MÁQUINA
async function cargarMensajesHMI() {

    const consultaActual = ++cargaMensajesHMI;
    const maquinaId = maquinaSeleccionada?._id;

    mensajesHMI = [];
    mensajeHMISeleccionado = null;

    resultadosHMI.style.display = "none";
    resultadosHMI.replaceChildren();

    if (!maquinaId) return;

    try {

        const mensajes = [];
        const tamanoPagina = 1000;

        // Cargar todos los mensajes por bloques
        for (let inicio = 0; ; inicio += tamanoPagina) {

            const { data, error } =
                await window.supabaseClient
                    .from("mensajes_hmi")
                    .select("codigo, descripcion")
                    .eq("maquina_mongo_id", maquinaId)
                    .order("descripcion")
                    .range(inicio, inicio + tamanoPagina - 1);

            if (error) throw error;

            // Evitar resultados de otra máquina
            if (
                consultaActual !== cargaMensajesHMI ||
                maquinaSeleccionada?._id !== maquinaId
            ) {
                return;
            }

            mensajes.push(...data);

            if (data.length < tamanoPagina) break;

        }

        mensajesHMI = mensajes;

        console.log(
            "Mensajes HMI cargados:",
            mensajesHMI.length
        );

    } catch (error) {

        if (consultaActual !== cargaMensajesHMI) return;

        console.error(
            "Error cargando mensajes HMI:",
            error
        );

        resultadosHMI.textContent =
            "No se pudieron cargar los mensajes HMI.";

        resultadosHMI.style.display = "block";

    }

}


// MOSTRAR Y FILTRAR MENSAJES HMI
function mostrarResultadosHMI() {

    resultadosHMI.replaceChildren();

    // Solo mostrar si el campo tiene el foco
    if (
        document.activeElement !== inputMensaje ||
        !maquinaSeleccionada
    ) {
        resultadosHMI.style.display = "none";
        return;
    }

    const texto = inputMensaje.value
        .trim()
        .toLocaleLowerCase("es");

    // Filtrar por cualquier parte de la descripción
    const filtrados = mensajesHMI.filter(mensaje =>
        (mensaje.descripcion || "")
            .toLocaleLowerCase("es")
            .includes(texto)
    );

    if (filtrados.length === 0) {

        const aviso = document.createElement("div");

        aviso.className = "hmi-sin-resultados";
        aviso.textContent = "No se encontraron mensajes";

        resultadosHMI.appendChild(aviso);

    } else {

        filtrados.forEach(mensaje => {

            const tarjeta = document.createElement("button");

            tarjeta.type = "button";
            tarjeta.className = "hmi-resultado";

            tarjeta.textContent =
                mensaje.codigo === null ||
                mensaje.codigo === undefined ||
                mensaje.codigo === ""
                    ? mensaje.descripcion
                    : `${mensaje.codigo} - ${mensaje.descripcion}`;

            // Seleccionar mensaje
            tarjeta.addEventListener("click", () => {

                mensajeHMISeleccionado = mensaje;

                inputMensaje.value = mensaje.descripcion;
                inputCodigo.value = mensaje.codigo ?? "";

                inputMensaje.classList.remove("hmi-error");
                inputMensaje.classList.add("hmi-ok");

                // Invalidar búsquedas anteriores por código
                busquedaHMI++;

                resultadosHMI.style.display = "none";
                inputMensaje.blur();

            });

            resultadosHMI.appendChild(tarjeta);

        });

    }

    resultadosHMI.style.display = "block";

}

// ========================================
// EVENTOS DEL BUSCADOR HMI
// ========================================

// Mostrar tarjetas al entrar en el campo
inputMensaje.addEventListener("focus", () => {

    mostrarResultadosHMI();

});

// Filtrar conforme escribe
inputMensaje.addEventListener("input", () => {

    // La descripción escrita todavía no está seleccionada
    mensajeHMISeleccionado = null;

    // Limpiar código anterior
    inputCodigo.value = "";

    inputMensaje.classList.remove("hmi-ok");

    // Invalidar búsquedas anteriores por código
    busquedaHMI++;

    mostrarResultadosHMI();

});

// Ocultar tarjetas al salir del campo
inputMensaje.addEventListener("blur", () => {

    setTimeout(() => {

        if (
            !resultadosHMI.contains(document.activeElement)
        ) {
            resultadosHMI.style.display = "none";
        }

    }, 150);

});

// Buscar mensaje HMI en Supabase
let busquedaHMI = 0;

inputCodigo.addEventListener("input", async () => {

    const codigo = inputCodigo.value.trim();

    // Invalidar una selección HMI anterior
    mensajeHMISeleccionado = null;

    const busquedaActual = ++busquedaHMI;

    inputMensaje.classList.remove("hmi-ok", "hmi-error");

    if (!codigo) {
        inputMensaje.value = "";
        return;
    }

    if (!maquinaSeleccionada) {
        inputMensaje.value = "Seleccione una máquina";
        inputMensaje.classList.add("hmi-error");
        return;
    }

    const maquinaId = maquinaSeleccionada._id;

    inputMensaje.value = "Buscando código HMI...";

    try {

        const { data, error } =
            await window.supabaseClient
                .from("mensajes_hmi")
                .select("codigo, descripcion")
                .eq("maquina_mongo_id", maquinaId)
                .eq("codigo", codigo)
                .maybeSingle();

        // Ignorar respuestas de búsquedas anteriores
        if (busquedaActual !== busquedaHMI) return;

        // Ignorar si ha cambiado la máquina
        if (maquinaSeleccionada?._id !== maquinaId) return;

        if (error) {
            throw error;
        }

        if (data) {
            inputMensaje.value = data.descripcion;
            mensajeHMISeleccionado = data;
            inputMensaje.classList.add("hmi-ok");
        } else {
            inputMensaje.value = "Código HMI no encontrado";
            inputMensaje.classList.add("hmi-error");
        }

    } catch (error) {

        if (busquedaActual !== busquedaHMI) return;
        console.error("Error buscando mensaje HMI:", error);
        inputMensaje.value =
            "Error consultando código HMI";

        inputMensaje.classList.add("hmi-error");

    }

});


// REGISTRAR NUEVA AVERÍA
const btnAbrirAveria =
    document.getElementById("btnAbrirAveria");

async function abrirAveria() {

    // Evitar dobles pulsaciones
    if (btnAbrirAveria.disabled) return;

    // Comprobar fábrica
    if (!fabricaSeleccionada) {
        alert("Selecciona una fábrica");
        return;
    }

    // Comprobar máquina
    if (!maquinaSeleccionada) {
        alert("Selecciona una máquina");
        return;
    }

    // Obtener código HMI
    const codigoHMI = inputCodigo.value.trim();

    if (!codigoHMI && !mensajeHMISeleccionado) {
        alert("Introduce un código o selecciona un mensaje HMI");
        return;
    }

    // La columna codiasync function abrirAveria() {go_hmi actual es numérica
    const codigoNumero =
    codigoHMI === "" ? null : Number(codigoHMI);

    if (
        codigoNumero !== null &&
        (
            !Number.isSafeInteger(codigoNumero) ||
            codigoNumero < 0
        )
    ) {
        alert("Introduce un código HMI numérico válido");
        return;
    }

    // Obtener descripción
    const mensajeHMI = inputMensaje.value.trim();

    // Comprobar que el mensaje HMI está seleccionado
    if (
        !mensajeHMISeleccionado ||
        mensajeHMISeleccionado.descripcion !== mensajeHMI
    ) {
        alert("Selecciona un mensaje HMI válido de la lista");
        return;
    }

    if (
        !mensajeHMI ||
        mensajeHMI === "Buscando código HMI..." ||
        mensajeHMI === "Error consultando código HMI" ||
        mensajeHMI === "Código HMI no encontrado"
    ) {
        alert("Espera a que se identifique el mensaje HMI");
        return;
    }

    // Comentarios del operario
    const comentarios =
        document.getElementById("comentarios").value.trim();

    // Preparar registro
    const nuevaAveria = {

        fabrica_mongo_id: fabricaSeleccionada._id,

        maquina_mongo_id: maquinaSeleccionada._id,

        // Compatibilidad con la columna antigua
        maquina: maquinaSeleccionada.name,

        seccion_id: seccionSeleccionada,

        codigo_hmi: codigoNumero,

        mensaje_hmi: mensajeHMI,

        comentarios: comentarios,

        estado: "abierta",

        fecha_apertura: new Date().toISOString(),

        origen: "pc"

    };

    // Bloquear botón mientras se guarda
    btnAbrirAveria.disabled = true;
    btnAbrirAveria.textContent = "Guardando avería...";

    try {

        const { error } =
            await window.supabaseClient
                .from("averias")
                .insert(nuevaAveria);

        if (error) {
            throw error;
        }

        await consultarAveriaActiva();

        console.log(
            "Avería registrada:",
            nuevaAveria
        );

        // Limpiar únicamente los datos de incidencia
        inputCodigo.value = "";
        inputMensaje.value = "";

        mensajeHMISeleccionado = null;

        resultadosHMI.replaceChildren();
        resultadosHMI.style.display = "none";

        document.getElementById("comentarios").value = "";

        inputMensaje.classList.remove(
            "hmi-ok",
            "hmi-error"
        );

    } catch (error) {

        console.error(
            "Error registrando avería:",
            error
        );

        alert("No se ha podido registrar la avería");

    } finally {

        btnAbrirAveria.disabled = false;

        btnAbrirAveria.textContent =
            "🔴 ABRIR AVERÍA";

    }

}

// Evento del botón
btnAbrirAveria.addEventListener(
    "click",
    abrirAveria
);

// Menú lateral
const menuButton = document.getElementById("menuButton");
const sideMenu = document.getElementById("sideMenu");
const overlay = document.getElementById("overlay");

if (menuButton && sideMenu && overlay) {

    menuButton.addEventListener("click", () => {
        sideMenu.classList.add("open");
        overlay.classList.add("show");
    });

    overlay.addEventListener("click", () => {
        sideMenu.classList.remove("open");
        overlay.classList.remove("show");
    });

}


// Inicializar
async function iniciarNuevaAveria() {

    const { data } =
        await window.supabaseClient.auth.getSession();

    if (data.session) {
        await cargarFabricas();
    } else {
        contenedorFabricas.textContent =
            "Inicia sesión para consultar las fábricas.";
    }

}


// Actualizar después de iniciar sesión
window.supabaseClient.auth.onAuthStateChange(
    (event) => {

        if (event === "SIGNED_IN") {
            setTimeout(iniciarNuevaAveria, 0);
        }

    }
);

iniciarNuevaAveria();