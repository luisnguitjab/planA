// Elementos de la sección "Antes del asado, que comprar?"
const antesForm = document.getElementById("antes-form");
const adultosInput = document.getElementById("adultos");
const ninosInput = document.getElementById("ninos");
const precioKiloInput = document.getElementById("precio-kilo");
const extrasDinamicos = document.getElementById("extras-dinamicos");
const nuevoItemTipo = document.getElementById("nuevo-item-tipo");
const btnAgregarItem = document.getElementById("btn-agregar-item");
const btnLimpiarAntes = document.getElementById("btn-limpiar-antes");
const outputAntes = document.getElementById("output-antes");

// Elementos de la sección "Después del asado, rendición gastos!"
const rendicionForm = document.getElementById("rendicion-form");
const compraUnicaCheck = document.getElementById("compra-unica");
const bloqueCompradorUnico = document.getElementById("bloque-comprador-unico");
const compradorUnicoInput = document.getElementById("comprador-unico");
const listaRendicionItems = document.getElementById("lista-rendicion-items");
const btnLimpiarTodo = document.getElementById("btn-limpiar-todo");
const outputDespues = document.getElementById("output-despues");

// Expresión regular: acepta solo letras (incluidas tildes/ñ), espacios, apóstrofes o guiones
const regexNombreNoNumerico = /^[A-Za-zÁÉÍÓÚÜáéíóúüÑñ' -]+$/;

// Estado compartido entre ambas secciones para recalcular sin borrar pantalla
let estadoPresupuesto = null;
let contadorDinamicos = 0;

/**
 * Limpia separadores de miles (.) y espacios antes de convertir a número.
 */
function limpiarMiles(valor) {
  return String(valor).replace(/\./g, "").replace(/\s+/g, "").trim();
}

/**
 * Formatea un número entero o cadena numérica con separador de miles (.)
 * Ej: 12000 -> "12.000"
 */
function formatearMiles(valor) {
  const limpio = limpiarMiles(valor).replace(/\D/g, "");
  if (limpio === "") return "";
  return Number(limpio).toLocaleString("es-AR");
}

/**
 * Formatea pesos enteros con signo $ y separador de miles (.)
 * Ej: 45000 -> "$45.000"
 */
function formatearPesos(numero) {
  return `$${Math.round(numero).toLocaleString("es-AR")}`;
}

/**
 * Formatea kilos con coma decimal en lugar de punto (ej: 3.5 -> "3,50").
 */
function formatearKilosConComa(kilos) {
  return kilos.toFixed(2).replace(".", ",");
}

/**
 * Calcula los kilos totales de carne (0,50 kg por adulto y 0,25 kg por niño).
 */
function calcularKilosCarne(adultos, ninos) {
  return adultos * 0.5 + ninos * 0.25;
}

/**
 * Valida que un nombre de adulto no contenga números ni caracteres inválidos.
 */
function esNombreValido(nombre) {
  return regexNombreNoNumerico.test(nombre.trim());
}

/**
 * Aplica el formateo automático de miles (.) mientras el usuario escribe.
 */
function configurarFormatoMiles(input) {
  input.addEventListener("input", () => {
    const cursorPos = input.selectionStart;
    const antes = input.value;
    const formateado = formatearMiles(antes);
    input.value = formateado;

    const diff = formateado.length - antes.length;
    if (typeof cursorPos === "number") {
      const nuevaPos = Math.max(0, cursorPos + diff);
      input.setSelectionRange(nuevaPos, nuevaPos);
    }
  });
}

/**
 * Registra el formateo de miles en todos los campos .extra-monto que aún no lo tengan.
 */
function registrarMontosExistentes() {
  for (const monto of document.querySelectorAll("#antes-form .extra-monto")) {
    if (!monto.dataset.milesConfigurado) {
      configurarFormatoMiles(monto);
      monto.dataset.milesConfigurado = "true";
    }
  }
}

/**
 * Vincula el comportamiento de habilitar/deshabilitar el monto de una fila opcional.
 */
function configurarFilaOpcional(fila) {
  const check = fila.querySelector(".extra-check");
  const monto = fila.querySelector(".extra-monto");

  check.addEventListener("change", () => {
    monto.disabled = !check.checked;
    if (!check.checked) {
      monto.value = "";
    } else {
      monto.focus();
    }
  });
}

// Inicialización de formato de miles y filas opcionales base
configurarFormatoMiles(precioKiloInput);
registrarMontosExistentes();

for (const fila of document.querySelectorAll("#antes-form .extra-fila")) {
  configurarFilaOpcional(fila);
}

/**
 * Agrega un nuevo ítem dinámico (previa, postre, otros) usando insertAdjacentHTML().
 */
function agregarItemDinamico() {
  contadorDinamicos += 1;
  const tipo = nuevoItemTipo.value;
  const idCheck = `extra-din-${contadorDinamicos}`;

  const htmlFila = `
    <div class="extra-fila" data-item="${tipo} #${contadorDinamicos}">
      <label class="opcion-extra" for="${idCheck}">
        <input type="checkbox" id="${idCheck}" class="extra-check" checked />
        ${tipo} #${contadorDinamicos}
      </label>
      <input
        type="text"
        inputmode="numeric"
        class="extra-monto"
        placeholder="Monto $"
        autocomplete="off"
      />
    </div>
  `;

  extrasDinamicos.insertAdjacentHTML("beforeend", htmlFila);
  const nuevaFila = extrasDinamicos.lastElementChild;
  configurarFilaOpcional(nuevaFila);
  registrarMontosExistentes();
  nuevaFila.querySelector(".extra-monto").focus();
}

/**
 * Sincroniza los inputs de pagador en "Después del asado" con los ítems activos.
 */
function sincronizarFormularioRendicion(items) {
  const pagadoresPrevios = {};
  for (const input of listaRendicionItems.querySelectorAll(".pagador-item")) {
    pagadoresPrevios[input.dataset.concepto] = input.value;
  }

  let html = "";
  for (const item of items) {
    const valorPrevio = pagadoresPrevios[item.concepto] || "";
    html += `
      <div class="rendicion-fila">
        <span><strong>${item.concepto}</strong> (${formatearPesos(item.monto)})</span>
        <input
          type="text"
          class="pagador-item"
          data-concepto="${item.concepto}"
          value="${valorPrevio}"
          placeholder="¿Quién lo compró? (vacío = común)"
        />
      </div>
    `;
  }

  listaRendicionItems.innerHTML = html;
}

/**
 * Calcula la sección "Antes del asado, que comprar?" y permite recalcular en sitio.
 */
function calcularAntes(e) {
  e.preventDefault();

  const adultos = Number(adultosInput.value);
  const ninos = Number(ninosInput.value || 0);
  const precioKilo = Number(limpiarMiles(precioKiloInput.value));

  if (!Number.isInteger(adultos) || adultos <= 0) {
    alert("Ingresá una cantidad entera de adultos mayor a 0.");
    return;
  }

  if (!Number.isInteger(ninos) || ninos < 0) {
    alert("La cantidad de niños debe ser un entero igual o mayor a 0.");
    return;
  }

  if (!Number.isInteger(precioKilo) || precioKilo <= 0) {
    alert("Ingresá un precio entero por kilo de carne mayor a 0.");
    return;
  }

  const kilosCarne = calcularKilosCarne(adultos, ninos);
  const costoCarne = Math.round(kilosCarne * precioKilo);

  const items = [{ concepto: "carne", monto: costoCarne }];
  let totalExtras = 0;

  for (const fila of document.querySelectorAll("#antes-form .extra-fila")) {
    const check = fila.querySelector(".extra-check");
    const montoInput = fila.querySelector(".extra-monto");

    if (check.checked) {
      const monto = Number(limpiarMiles(montoInput.value));
      if (!Number.isInteger(monto) || monto <= 0) {
        alert(`Ingresá un monto entero mayor a 0 para "${fila.dataset.item}".`);
        montoInput.focus();
        return;
      }
      totalExtras += monto;
      items.push({ concepto: fila.dataset.item, monto });
    }
  }

  const totalGeneral = costoCarne + totalExtras;
  const porAdulto = totalGeneral / adultos;

  estadoPresupuesto = {
    adultos,
    ninos,
    kilosCarne,
    costoCarne,
    totalExtras,
    totalGeneral,
    items,
  };

  outputAntes.innerHTML = `
    <p><strong>Precio por kg ingresado:</strong> $${formatearMiles(precioKilo)}</p>
    <p><strong>Carne a comprar:</strong> ${formatearKilosConComa(kilosCarne)} kg (${formatearPesos(costoCarne)})</p>
    <p><strong>Opcionales seleccionados:</strong> ${formatearPesos(totalExtras)}</p>
    <p><strong>Total estimado:</strong> ${formatearPesos(totalGeneral)}</p>
    <p><strong>Estimación por adulto (${formatearMiles(adultos)}):</strong> ${formatearPesos(porAdulto)}</p>
  `;
  outputAntes.classList.remove("hide");

  sincronizarFormularioRendicion(items);
}

/**
 * Calcula la sección "Después del asado, rendición gastos!" (compra única o por ítem).
 */
function calcularRendicion(e) {
  e.preventDefault();

  if (!estadoPresupuesto) {
    alert("Primero calculá la sección 'Antes del asado, que comprar?'.");
    return;
  }

  const { adultos, totalGeneral, items } = estadoPresupuesto;
  const cuotaAdulto = totalGeneral / adultos;
  const aportes = {};
  let gastoComun = 0;

  if (compraUnicaCheck.checked) {
    const comprador = compradorUnicoInput.value.trim();
    if (!comprador || !esNombreValido(comprador)) {
      alert("Ingresá un nombre válido (sin números) para quien compró todo.");
      compradorUnicoInput.focus();
      return;
    }
    aportes[comprador] = totalGeneral;
  } else {
    for (const input of listaRendicionItems.querySelectorAll(".pagador-item")) {
      const nombre = input.value.trim();
      const concepto = input.dataset.concepto;
      const itemObj = items.find((i) => i.concepto === concepto);
      const monto = itemObj ? itemObj.monto : 0;

      if (nombre === "") {
        gastoComun += monto;
      } else {
        if (!esNombreValido(nombre)) {
          alert(`El nombre en "${concepto}" debe ser no numérico.`);
          input.focus();
          return;
        }
        const clave = nombre.toLowerCase();
        if (!aportes[clave]) {
          aportes[clave] = { nombre, total: 0 };
        }
        aportes[clave].total += monto;
      }
    }
  }

  let detalleHTML = `<p><strong>Gasto común (sin pagador asignado):</strong> ${formatearPesos(gastoComun)}</p><ul>`;

  if (compraUnicaCheck.checked) {
    const [nombre, monto] = Object.entries(aportes)[0];
    const saldo = monto - cuotaAdulto;
    detalleHTML += `
      <li>
        <strong>${nombre}</strong> pagó ${formatearPesos(monto)} →
        <span class="saldo-positivo">Le deben reintegrar ${formatearPesos(saldo)}</span>
      </li>
    `;
  } else {
    const pagadores = Object.values(aportes);
    for (const p of pagadores) {
      const saldo = p.total - cuotaAdulto;
      const esPositivo = saldo >= 0;
      const textoSaldo = esPositivo
        ? `Recibe ${formatearPesos(saldo)}`
        : `Debe poner ${formatearPesos(Math.abs(saldo))}`;
      detalleHTML += `
        <li>
          <strong>${p.nombre}</strong> (aportó ${formatearPesos(p.total)}) →
          <span class="${esPositivo ? "saldo-positivo" : "saldo-negativo"}">${textoSaldo}</span>
        </li>
      `;
    }

    const restantes = Math.max(adultos - pagadores.length, 0);
    if (restantes > 0) {
      detalleHTML += `
        <li>
          ${restantes} adulto(s) sin aporte previo →
          <span class="saldo-negativo">Ponen ${formatearPesos(cuotaAdulto)} c/u</span>
        </li>
      `;
    }
  }

  detalleHTML += "</ul>";
  outputDespues.innerHTML = detalleHTML;
  outputDespues.classList.remove("hide");
}

/**
 * Alterna entre comprador único o detalle por ítem.
 */
compraUnicaCheck.addEventListener("change", () => {
  bloqueCompradorUnico.classList.toggle("hide", !compraUnicaCheck.checked);
  listaRendicionItems.classList.toggle("hide", compraUnicaCheck.checked);
});

/**
 * Limpia solo la pantalla/resultados o todo el formulario según el botón.
 */
function limpiarPantalla(resetearTodo) {
  outputAntes.innerHTML = "";
  outputAntes.classList.add("hide");
  outputDespues.innerHTML = "";
  outputDespues.classList.add("hide");

  if (resetearTodo) {
    antesForm.reset();
    rendicionForm.reset();
    extrasDinamicos.innerHTML = "";
    listaRendicionItems.innerHTML = "";
    bloqueCompradorUnico.classList.add("hide");
    listaRendicionItems.classList.remove("hide");
    estadoPresupuesto = null;

    for (const monto of document.querySelectorAll("#antes-form .extra-monto")) {
      monto.disabled = true;
      monto.value = "";
    }
  }
}

btnAgregarItem.addEventListener("click", agregarItemDinamico);
antesForm.addEventListener("submit", calcularAntes);
rendicionForm.addEventListener("submit", calcularRendicion);
btnLimpiarAntes.addEventListener("click", () => limpiarPantalla(false));
btnLimpiarTodo.addEventListener("click", () => limpiarPantalla(true));