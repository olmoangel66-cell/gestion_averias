// Comprobar si ya existe una sesión
async function iniciarSesion() {

  const { data, error } =
    await window.supabaseClient.auth.getSession();

  // Si ya existe una sesión, no pedir credenciales
  if (!error && data.session) {

    console.log("Sesión recuperada correctamente");
    console.log("Usuario:", data.session.user.email);

    return;
  }

  // Si no hay sesión, solicitar acceso
  const email = prompt("Correo de acceso a Averías:");

  if (!email) return;

  const password = prompt("Contraseña:");

  if (!password) return;

  const { data: loginData, error: loginError } =
    await window.supabaseClient.auth.signInWithPassword({
      email,
      password
    });

  if (loginError) {

    console.error(
      "Error de autenticación:",
      loginError.message
    );

    alert("No se ha podido iniciar sesión");
    return;
  }

  console.log("Sesión iniciada correctamente");
  console.log("Usuario:", loginData.user.email);

}

// Iniciar comprobación
iniciarSesion();