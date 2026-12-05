//iniciocargar Secciones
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

    const lista =
        document.getElementById(
            "listaSecciones"
        );

    lista.innerHTML = "";

    data.forEach(seccion => {

        lista.innerHTML += `

            <div class="admin-card">

                <button
                    class="card-menu-btn"
                    onclick="toggleMenu(${seccion.id})">

                    ⋮

                </button>

                <div
                    id="menu-${seccion.id}"
                    class="card-actions">

                    <button
                        onclick="editarSeccion(${seccion.id}, '${seccion.nombre}')">

                        Editar

                    </button>

                    <button
                        onclick="eliminarSeccion(${seccion.id})">

                        Eliminar

                    </button>

                </div>

                <div class="admin-card-title">

                    ${seccion.nombre}

                </div>

            </div>

        `;

    });

}
//fin cargar seccions

//incio guardar seccions
async function guardarSeccion() {

    const input =
        document.getElementById(
            "nombreSeccion"
        );

    const nombre =
        input.value.trim();

    if (!nombre) {

        alert(
            "Introduce una sección"
        );

        return;
    }

    const { error } =
        await window.supabaseClient
            .from("secciones")
            .insert({
                nombre
            });

    if (error) {

        console.error(error);

        alert(
            "Error al guardar"
        );

        return;
    }

    input.value = "";

    cargarSecciones();

}
//fin guardar secciones

//evento boton guardar seccion
document
    .getElementById(
        "btnGuardarSeccion"
    )
    .addEventListener(
        "click",
        guardarSeccion
    );
   
//inicio eliminar Seccion
async function eliminarSeccion(id) {

    if (
        !confirm(
            "¿Eliminar la sección?"
        )
    ) return;

    const { error } =
        await window.supabaseClient
            .from("secciones")
            .delete()
            .eq("id", id);

    if (error) {

        console.error(error);

        return;
    }

    cargarSecciones();

}
// fin eliminar Seccion

//inicio funcion de toggleMenu para mostrar y ocultar el menu de acciones de cada seccion
function toggleMenu(id) {

    const menu =
        document.getElementById(
            `menu-${id}`
        );

    const estabaAbierto =
        menu.classList.contains(
            "show"
        );

    document
        .querySelectorAll(
            ".card-actions"
        )
        .forEach(m =>
            m.classList.remove(
                "show"
            )
        );

    if (!estabaAbierto) {

        menu.classList.add(
            "show"
        );

    }

}
//fin funcion de toggleMenu para mostrar y ocultar el menu de acciones de cada seccion

//inicio editar seccion
async function editarSeccion(
    id,
    nombreActual
) {

    const nuevoNombre =
        prompt(
            "Nombre de la sección",
            nombreActual
        );

    if (
        !nuevoNombre ||
        nuevoNombre.trim() === ""
    ) {
        return;
    }

    const { error } =
        await window.supabaseClient
            .from("secciones")
            .update({
                nombre:
                    nuevoNombre.trim()
            })
            .eq("id", id);

    if (error) {

        console.error(error);

        return;
    }

    cargarSecciones();

}
// fin editar Seccion

//evento para cerrar los menus de acciones al hacer click fuera de ellos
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

//inicio evento para guardar fabrica al presionar Enter en el input
document
    .getElementById(
        "nombreSeccion"
    )
    .addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Enter"
            ) {

                guardarSeccion();

            }

        }
    );
//fin evento para guardar fabrica al presionar Enter en el input

//cargar secciones al cargar la pagina
cargarSecciones();