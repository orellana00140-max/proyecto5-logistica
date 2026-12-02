import { login } from '../../services/auth.service.js';
import { mensajeError } from '../../services/api.js';
import { guardarSesion } from '../../utils/auth.js';

export function render(contenedor) {
  contenedor.innerHTML = `
    <div class="login-wrap">
      <div class="card shadow login-card">
        <div class="card-body p-4">
          <h4 class="text-center mb-1">Logística y Paquetería</h4>
          <p class="text-center text-muted mb-4">Inicie sesión para continuar</p>
          <div id="alerta" class="alert alert-danger d-none"></div>
          <form id="formLogin" novalidate>
            <div class="mb-3">
              <label class="form-label" for="correo">Correo</label>
              <input id="correo" name="correo" type="email" class="form-control" autocomplete="username" required>
            </div>
            <div class="mb-3">
              <label class="form-label" for="password">Contraseña</label>
              <input id="password" name="password" type="password" class="form-control" autocomplete="current-password" required>
            </div>
            <button id="btnEntrar" class="btn btn-primary w-100" type="submit">Entrar</button>
          </form>
        </div>
      </div>
    </div>`;

  const form = contenedor.querySelector('#formLogin');
  const alerta = contenedor.querySelector('#alerta');
  const boton = contenedor.querySelector('#btnEntrar');

  const mostrar = (texto) => {
    alerta.textContent = texto; // textContent: seguro contra XSS
    alerta.classList.remove('d-none');
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alerta.classList.add('d-none');
    const correo = form.correo.value.trim();
    const password = form.password.value;

    // Validación en frontend (el backend valida de nuevo)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return mostrar('Ingrese un correo válido');
    if (!password) return mostrar('Ingrese su contraseña');

    boton.disabled = true;
    try {
      const { token, usuario } = await login(correo, password);
      guardarSesion(token, usuario);
      location.hash = '#/';
    } catch (err) {
      mostrar(mensajeError(err));
    } finally {
      boton.disabled = false;
    }
  });
}
