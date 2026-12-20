console.log("SECCIONES.JS CARGADO");

const API_SECCIONES = "https://gestion-averias-api.onrender.com";

const listaFabricas = document.getElementById("listaFabricasSecciones");
const listaSecciones = document.getElementById("listaSecciones");
const listaMaquinas = document.getElementById("listaAsignacionMaquinas");

const inputNombre = document.getElementById("nombreSeccion");
const btnGuardar = document.getElementById("btnGuardarSeccion");

let fabricaSeleccionada = null;
let seccionSeleccionada = null;

let secciones = [];
let asignaciones = [];
let maquinasFabrica = [];


// Obtener token de Supabase
async function obtenerToken() {

    const { data, error } =
        await window.supabaseClient.auth.getSession();

    if (error || !data.session) {
        throw new Error("No hay sesión activa");
    }

    return data.session.access_token;
}

// Consultar nuestra API
async function consultarAPI(ruta) {

    const token = await obtenerToken();

    const response = await fetch(
        `${API_SECCIONES}${ruta}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    if (!response.ok) {
        throw new Error(`Error HTTP ${response.status}`);
    }

    return response.json();
}

// Cargar fábricas como tarjetas seleccionables
async function cargarFabricasSecciones() {

    listaFabricas.textContent = "Cargando fábricas...";

    try {

        const fabricas = await consultarAPI("/api/factories");

        listaFabricas.replaceChildren();

        fabricas.forEach(fabrica => {

            const tarjeta = document.createElement("button");

            tarjeta.type = "button";
            tarjeta.className = "admin-card";
            tarjeta.textContent = fabrica.name;
            tarjeta.setAttribute("aria-pressed", "false");

            tarjeta.addEventListener("click", async () => {

                // Guardar fábrica seleccionada
                fabricaSeleccionada = fabrica;

                // Reiniciar filtro de sección
                seccionSeleccionada = null;

                // Resaltar fábrica seleccionada
                listaFabricas
                    .querySelectorAll(".admin-card")
                    .forEach(card => {
                        card.classList.remove("selected");
                        card.setAttribute("aria-pressed", "false");
                    });

                tarjeta.classList.add("selected");
                tarjeta.setAttribute("aria-pressed", "true");

                // Seleccionar visualmente la tarjeta Todas
                listaSecciones
                    .querySelectorAll(".admin-card")
                    .forEach(card => {
                        card.classList.remove("selected");
                        card.setAttribute("aria-pressed", "false");
                    });

                const tarjetaTodas =
                    listaSecciones.querySelector(".admin-card");

                if (tarjetaTodas) {
                    tarjetaTodas.classList.add("selected");

                    const botonTodas = tarjetaTodas.querySelector(".section-select-btn");
                    
                    if (botonTodas) {
                        botonTodas.setAttribute("aria-pressed", "true");
                    }

                }

                console.log(
                    "Fábrica seleccionada:",
                    fabrica.name
                );

                // Cargar todas las máquinas de la nueva fábrica
                await cargarMaquinasSecciones();

            });

            listaFabricas.appendChild(tarjeta);

        });

    } catch (error) {

        console.error("Error cargando fábricas:", error);

        listaFabricas.textContent =
            "No se pudieron cargar las fábricas.";

    }

}

// Cargar secciones desde Supabase
async function cargarSecciones() {
 
    const { data, error } =
        await window.supabaseClient
            .from("secciones")
            .select("id, nombre, activa")
            .order("nombre");
 
    if (error) {
        console.error(error);
        listaSecciones.textContent = "Error cargando secciones";
        return;
    }
 
    secciones = data;
 
    listaSecciones.replaceChildren();
 
    // Tarjeta Todas
    crearTarjetaSeccion("Todas", null);
 
    // Tarjetas de secciones
    secciones
        .filter(s => s.activa)
        .forEach(seccion => {
            crearTarjetaSeccion(seccion.nombre, seccion.id);
        });
 
}

// Crear tarjeta de sección con menú de acciones
function crearTarjetaSeccion(nombre, id) {

    const tarjeta = document.createElement("div");
    tarjeta.className = "admin-card";

    // Botón para seleccionar la sección
    const botonSeleccion = document.createElement("button");

    botonSeleccion.type = "button";
    botonSeleccion.className = "section-select-btn";
    botonSeleccion.textContent = nombre;
    botonSeleccion.setAttribute("aria-pressed", "false");

    botonSeleccion.addEventListener("click", () => {

        seccionSeleccionada = id;

        // Quitar selección anterior
        listaSecciones
            .querySelectorAll(".admin-card")
            .forEach(card => {
                card.classList.remove("selected");
            });

        listaSecciones
            .querySelectorAll(".section-select-btn")
            .forEach(btn => {
                btn.setAttribute("aria-pressed", "false");
            });

        tarjeta.classList.add("selected");
        botonSeleccion.setAttribute("aria-pressed", "true");

        mostrarMaquinasFiltradas();

    });

    tarjeta.appendChild(botonSeleccion);

    // La tarjeta Todas no tiene editar ni eliminar
    if (id === null) {
        listaSecciones.appendChild(tarjeta);
        return;
    }

    const seccion = secciones.find(s => s.id === id);

    if (!seccion) {
        listaSecciones.appendChild(tarjeta);
        return;
    }

    // Botón de tres puntos
    const botonMenu = document.createElement("button");

    botonMenu.type = "button";
    botonMenu.className = "card-menu-btn";
    botonMenu.textContent = "⋮";
    botonMenu.setAttribute("aria-label", `Opciones de ${nombre}`);

    // Menú desplegable
    const menu = document.createElement("div");
    menu.className = "card-actions";

    const botonEditar = document.createElement("button");
    botonEditar.type = "button";
    botonEditar.textContent = "Editar";

    botonEditar.addEventListener("click", async () => {
        menu.classList.remove("show");
        await editarSeccion(seccion);
    });

    const botonEliminar = document.createElement("button");
    botonEliminar.type = "button";
    botonEliminar.textContent = "Eliminar";

    botonEliminar.addEventListener("click", async () => {
        menu.classList.remove("show");
        await eliminarSeccion(seccion);
    });

    menu.append(botonEditar, botonEliminar);

    botonMenu.addEventListener("click", event => {

        event.stopPropagation();

        const estabaAbierto = menu.classList.contains("show");

        // Cerrar otros menús
        listaSecciones
            .querySelectorAll(".card-actions")
            .forEach(m => m.classList.remove("show"));

        if (!estabaAbierto) {
            menu.classList.add("show");
        }

    });

    tarjeta.append(botonMenu, menu);

    listaSecciones.appendChild(tarjeta);

}


// Crear sección
async function guardarSeccion() {

    const nombre = inputNombre.value.trim();

    if (!nombre) {
        alert("Introduce el nombre de la sección");
        return;
    }

    const { error } =
        await window.supabaseClient
            .from("secciones")
            .insert({
                nombre,
                activa: true
            });

    if (error) {
        console.error(error);
        alert("Error al guardar sección");
        return;
    }

    inputNombre.value = "";

    await cargarSecciones();

    if (fabricaSeleccionada) {
        await cargarMaquinasSecciones();
    }

}

// Editar sección
async function editarSeccion(seccion) {

    const nombre = prompt(
        "Nuevo nombre de la sección:",
        seccion.nombre
    );

    if (!nombre || !nombre.trim()) return;

    const { error } =
        await window.supabaseClient
            .from("secciones")
            .update({
                nombre: nombre.trim()
            })
            .eq("id", seccion.id);

    if (error) {
        console.error(error);
        alert("Error al editar sección");
        return;
    }

    await cargarSecciones();

    if (fabricaSeleccionada) {
        await cargarMaquinasSecciones();
    }

}

// Eliminar sección
async function eliminarSeccion(seccion) {

    if (!confirm(`¿Eliminar la sección ${seccion.nombre}?`)) {
        return;
    }

    const { error } =
        await window.supabaseClient
            .from("secciones")
            .delete()
            .eq("id", seccion.id);

    if (error) {
        console.error(error);
        alert(
            "No se puede eliminar la sección. " +
            "Comprueba si tiene máquinas asignadas."
        );
        return;
    }

    await cargarSecciones();

    if (fabricaSeleccionada) {
        await cargarMaquinasSecciones();
    }

}


// Cargar máquinas y asignaciones
async function cargarMaquinasSecciones() {

    if (!fabricaSeleccionada) return;

    listaMaquinas.textContent = "Cargando máquinas...";

    try {

        const [maquinas, resultado] = await Promise.all([

            consultarAPI(
                `/api/machines?factoryId=${encodeURIComponent(
                    fabricaSeleccionada._id
                )}`
            ),

            window.supabaseClient
                .from("maquinas_secciones")
                .select("maquina_mongo_id, seccion_id")

        ]);

        if (resultado.error) {
            throw resultado.error;
        }

        maquinasFabrica = maquinas;
        asignaciones = resultado.data;

        mostrarMaquinasFiltradas();

    } catch (error) {

        console.error("Error cargando máquinas:", error);

        listaMaquinas.textContent =
            "Error cargando máquinas";

    }

}

// Mostrar máquinas filtradas por sección
function mostrarMaquinasFiltradas() {

    let maquinas = maquinasFabrica;

    // Filtrar por sección si hay una seleccionada
    if (seccionSeleccionada !== null) {

        const idsMaquinas = asignaciones
            .filter(asignacion =>
                asignacion.seccion_id === seccionSeleccionada
            )
            .map(asignacion =>
                asignacion.maquina_mongo_id
            );

        maquinas = maquinasFabrica.filter(maquina =>
            idsMaquinas.includes(maquina._id)
        );

    }

    listaMaquinas.replaceChildren();

    if (maquinas.length === 0) {

        listaMaquinas.textContent =
            "No hay máquinas para este filtro.";

        return;
    }

    maquinas.forEach(maquina => {

        const tarjeta = document.createElement("div");
        tarjeta.className = "admin-card";

        const titulo = document.createElement("div");
        titulo.className = "admin-card-title";
        titulo.textContent = maquina.name;

        const selector = document.createElement("select");
        selector.className = "tablet-input";

        selector.add(new Option("Sin sección", ""));

        secciones
            .filter(s => s.activa)
            .forEach(seccion => {

                selector.add(
                    new Option(seccion.nombre, seccion.id)
                );

            });

        const asignacion = asignaciones.find(
            a => a.maquina_mongo_id === maquina._id
        );

        if (asignacion) {
            selector.value = String(asignacion.seccion_id);
        }

        // Guardar cambios de sección
        selector.addEventListener("change", async () => {

            const nuevaSeccion = selector.value;

            selector.disabled = true;

            let error;

            if (nuevaSeccion) {

                const resultado =
                    await window.supabaseClient
                        .from("maquinas_secciones")
                        .upsert({
                            maquina_mongo_id: maquina._id,
                            seccion_id: Number(nuevaSeccion)
                        });

                error = resultado.error;

            } else {

                const resultado =
                    await window.supabaseClient
                        .from("maquinas_secciones")
                        .delete()
                        .eq("maquina_mongo_id", maquina._id);

                error = resultado.error;

            }

            selector.disabled = false;

            if (error) {

                console.error(error);
                alert("Error guardando asignación");

                await cargarMaquinasSecciones();
                return;
            }

            // Actualizar las asignaciones en memoria
            asignaciones = asignaciones.filter(
                a => a.maquina_mongo_id !== maquina._id
            );

            if (nuevaSeccion) {

                asignaciones.push({
                    maquina_mongo_id: maquina._id,
                    seccion_id: Number(nuevaSeccion)
                });

            }

            console.log(
                "Sección asignada:",
                maquina.name,
                nuevaSeccion
            );

            // Actualizar tarjetas según el filtro activo
            mostrarMaquinasFiltradas();

        });

        tarjeta.append(titulo, selector);
        listaMaquinas.appendChild(tarjeta);

    });

}

// Botón guardar
btnGuardar.addEventListener("click", guardarSeccion);


// Guardar pulsando Enter
inputNombre.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        guardarSeccion();
    }

});

// Inicializar
async function iniciarSecciones() {

    const { data } =
        await window.supabaseClient.auth.getSession();

    if (!data.session) {
        listaFabricas.textContent =
            "Inicia sesión para administrar secciones.";
        return;
    }

    await cargarSecciones();
    await cargarFabricasSecciones();

}


// Esperar inicio de sesión
window.supabaseClient.auth.onAuthStateChange(event => {

    if (event === "SIGNED_IN") {
        setTimeout(iniciarSecciones, 0);
    }

});

iniciarSecciones();