//iniciocargar Fabricas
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

    const lista =
        document.getElementById(
            "listaFabricas"
        );

    lista.innerHTML = "";

    data.forEach(fabrica => {

        lista.innerHTML += `

            <div class="admin-card">

                <button
                    class="card-menu-btn"
                    onclick="toggleMenu(${fabrica.id})">

                    ⋮

                </button>

                <div
                    id="menu-${fabrica.id}"
                    class="card-actions">

                    <button
                        onclick="editarFabrica(${fabrica.id}, '${fabrica.nombre}')">

                        Editar

                    </button>

                    <button
                        onclick="eliminarFabrica(${fabrica.id})">

                        Eliminar

                    </button>

                </div>

                <div class="admin-card-title">

                    ${fabrica.nombre}

                </div>

            </div>

        `;

    });

}
//fin cargar Fabricas

//incio guardar Fabricas
async function guardarFabrica() {

    const input =
        document.getElementById(
            "nombreFabrica"
        );

    const nombre =
        input.value.trim();

    if (!nombre) {

        alert(
            "Introduce una fábrica"
        );

        return;
    }

    const { error } =
        await window.supabaseClient
            .from("fabricas")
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

    cargarFabricas();

}
//fin guardar Fabricas

//evento boton guardar fabrica
document
    .getElementById(
        "btnGuardarFabrica"
    )
    .addEventListener(
        "click",
        guardarFabrica
    );
   
//inicio eliminar Fabrica
async function eliminarFabrica(id) {

    if (
        !confirm(
            "¿Eliminar la fábrica?"
        )
    ) return;

    const { error } =
        await window.supabaseClient
            .from("fabricas")
            .delete()
            .eq("id", id);

    if (error) {

        console.error(error);

        return;
    }

    cargarFabricas();

}
// fin eliminar Fabrica

//inicio funcion de toggleMenu para mostrar y ocultar el menu de acciones de cada fabrica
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
//fin funcion de toggleMenu para mostrar y ocultar el menu de acciones de cada fabrica

//inicio editar Fabrica
async function editarFabrica(
    id,
    nombreActual
) {

    const nuevoNombre =
        prompt(
            "Nombre de la fábrica",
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
            .from("fabricas")
            .update({
                nombre:
                    nuevoNombre.trim()
            })
            .eq("id", id);

    if (error) {

        console.error(error);

        return;
    }

    cargarFabricas();

}
// fin editarFabrica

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
        "nombreFabrica"
    )
    .addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Enter"
            ) {

                guardarFabrica();

            }

        }
    );
//fin evento para guardar fabrica al presionar Enter en el input

//cargar fabricas al cargar la pagina
cargarFabricas();