// Inicio cargar fábricas
async function cargarFabricas() {

  const lista = document.getElementById("listaFabricas");

  lista.textContent = "Cargando fábricas...";

  try {

    // Obtener sesión de Supabase
    const { data, error } =
      await window.supabaseClient.auth.getSession();

    if (error || !data.session) {
      throw new Error("No hay sesión activa en Supabase");
    }

    // Consultar nuestra API con el token de Supabase
    const response = await fetch(
      "https://gestion-averias-api.onrender.com/api/factories",
      {
        headers: {
          Authorization: `Bearer ${data.session.access_token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const fabricas = await response.json();

    console.log("FÁBRICAS MONGODB:", fabricas);

    lista.innerHTML = "";

    fabricas.forEach(fabrica => {

      const tarjeta = document.createElement("div");
      tarjeta.className = "admin-card";

      const titulo = document.createElement("div");
      titulo.className = "admin-card-title";
      titulo.textContent = fabrica.name;

      tarjeta.appendChild(titulo);
      lista.appendChild(tarjeta);

    });

    if (fabricas.length === 0) {
      lista.textContent = "No hay fábricas disponibles.";
    }

  } catch (error) {

    console.error("Error cargando fábricas:", error);

    lista.textContent =
      "No se pudieron cargar las fábricas.";

  }

}
// Fin cargar fábricas

// Esperar a que Supabase tenga una sesión
async function iniciarFabricas() {

  const { data } =
    await window.supabaseClient.auth.getSession();

  if (data.session) {
    await cargarFabricas();
  } else {
    document.getElementById("listaFabricas").textContent =
      "Inicia sesión para consultar las fábricas.";
  }

}

// Cargar fábricas
iniciarFabricas();

// Actualizar cuando se inicia sesión
window.supabaseClient.auth.onAuthStateChange(
  (event) => {
    if (event === "SIGNED_IN") {
      setTimeout(cargarFabricas, 0);
    }
  }
);