
let maquinaEditando = null;

async function cargarFabricas() {

    const { data, error } =
        await window.supabaseClient
            .from("fabricas")
            .select("*")
            .order("nombre");

    if (error) {

        console.error(error);

        return;
    }

    const select =
        document.getElementById(
            "fabricaMaquina"
        );

    select.innerHTML = `
        <option value="">
            Seleccione fábrica
        </option>
    `;

    data.forEach(fabrica => {

        select.innerHTML += `

            <option
                value="${fabrica.id}">

                ${fabrica.nombre}

            </option>

        `;

    });

}

async function cargarSecciones() {

    const { data, error } =
        await window.supabaseClient
            .from("secciones")
            .select("*")
            .order("nombre");

    if (error) {

        console.error(error);

        return;
    }

    const select =
        document.getElementById(
            "seccionMaquina"
        );

    select.innerHTML = `
        <option value="">
            Seleccione sección
        </option>
    `;

    data.forEach(seccion => {

        select.innerHTML += `

            <option
                value="${seccion.id}">

                ${seccion.nombre}

            </option>

        `;

    });

}

async function cargarMaquinas() {

    const { data, error } =
    
        await window.supabaseClient
            .from("maquinas")
            .select(`
                *,
                fabricas(nombre),
                secciones(nombre)
            `)
            .order("codigo");

    if (error) {

        console.error(error);

        return;
    }

    const lista =
        document.getElementById(
            "listaMaquinas"
        );

    lista.innerHTML = "";

    data.forEach(maquina => {

        lista.innerHTML += `

            <div class="admin-card">

                <button
                    class="card-menu-btn"
                    onclick="toggleMenu(${maquina.id})">

                    ⋮

                </button>

                <div
                    id="menu-${maquina.id}"
                    class="card-actions">

                    <button
                        onclick="editarMaquina(${maquina.id})">

                        Editar

                    </button>

                    <button
                        onclick="eliminarMaquina(${maquina.id})">

                        Eliminar

                    </button>

                </div>

                <div class="admin-card-title">

                    ${maquina.codigo}

                </div>

                <div>

                    ${maquina.nombre}

                </div>

                <br>

                <small>

                    ${maquina.proyectos || ""}

                </small>

                <br>

                <small>

                    ${maquina.fabricas?.nombre || ""}
                    ·
                    ${maquina.secciones?.nombre || ""}

                </small>

            </div>

        `;

    });

}

async function guardarMaquina() {

    const codigo =
        document
            .getElementById(
                "codigoMaquina"
            )
            .value
            .trim();

    const nombre =
        document
            .getElementById(
                "nombreMaquina"
            )
            .value
            .trim();

    const proyectos =
        document
            .getElementById(
                "proyectosMaquina"
            )
            .value
            .trim();

    const fabrica_id =
        document
            .getElementById(
                "fabricaMaquina"
            )
            .value;

    const seccion_id =
        document
            .getElementById(
                "seccionMaquina"
            )
            .value;

    if (
        !codigo ||
        !nombre
    ) {

        alert(
            "Código y nombre son obligatorios"
        );

        return;
    }

    let error = null;

    //inicio guardar maquina

    if (maquinaEditando) {

        const resultado =
            await window.supabaseClient
                .from("maquinas")
                .update({

                    codigo,

                    nombre,

                    proyectos,

                    fabrica_id,

                    seccion_id

                })
                .eq(
                    "id",
                    maquinaEditando
                );

        error = resultado.error;

    } else {

        const resultado =
            await window.supabaseClient
                .from("maquinas")
                .insert({

                    codigo,

                    nombre,

                    proyectos,

                    fabrica_id,

                    seccion_id

                });

        error = resultado.error;

    }
    //fin guardar maquina

    if (error) {

        console.error(error);

        alert(
            "Error al guardar"
        );

        return;
    }

    document.getElementById(
        "codigoMaquina"
    ).value = "";

    document.getElementById(
        "nombreMaquina"
    ).value = "";

    document.getElementById(
        "proyectosMaquina"
    ).value = "";

    document.getElementById(
        "fabricaMaquina"
    ).value = "";

    document.getElementById(
        "seccionMaquina"
    ).value = "";

    maquinaEditando = null;

    document.getElementById(
        "btnGuardarMaquina"
    ).textContent =
        "Guardar Máquina";

    cargarMaquinas();

}

async function eliminarMaquina(id) {

    if (
        !confirm(
            "¿Eliminar la máquina?"
        )
    ) {
        return;
    }

    const { error } =
        await window.supabaseClient
            .from("maquinas")
            .delete()
            .eq("id", id);

    if (error) {

        console.error(error);

        return;
    }

    cargarMaquinas();

}

async function editarMaquina(id) {

    const { data, error } =
        await window.supabaseClient
            .from("maquinas")
            .select("*")
            .eq("id", id)
            .single();

    if (error) {

        console.error(error);

        return;

    }

    maquinaEditando = id;

    document.getElementById(
        "codigoMaquina"
    ).value = data.codigo;

    document.getElementById(
        "nombreMaquina"
    ).value = data.nombre;

    document.getElementById(
        "proyectosMaquina"
    ).value = data.proyectos || "";

    document.getElementById(
        "fabricaMaquina"
    ).value = data.fabrica_id;

    document.getElementById(
        "seccionMaquina"
    ).value = data.seccion_id;

    document.getElementById(
        "btnGuardarMaquina"
    ).textContent =
        "💾 Actualizar Máquina";

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}

function toggleMenu(id) {

    const menu =
        document.getElementById(
            `menu-${id}`
        );

    const abierto =
        menu.classList.contains(
            "show"
        );

    document
        .querySelectorAll(
            ".card-actions"
        )
        .forEach(menu =>
            menu.classList.remove(
                "show"
            )
        );

    if (!abierto) {

        menu.classList.add(
            "show"
        );

    }

}

document.addEventListener(
    "click",
    event => {

        const esMenu =
            event.target.closest(
                ".card-actions"
            );

        const esBoton =
            event.target.closest(
                ".card-menu-btn"
            );

        if (
            !esMenu &&
            !esBoton
        ) {

            document
                .querySelectorAll(
                    ".card-actions"
                )
                .forEach(menu =>
                    menu.classList.remove(
                        "show"
                    )
                );

        }

    }
);

document
    .getElementById(
        "btnGuardarMaquina"
    )
    .addEventListener(
        "click",
        guardarMaquina
    );

cargarFabricas();

cargarSecciones();

cargarMaquinas();