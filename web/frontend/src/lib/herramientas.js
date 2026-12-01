/* ============================================================
   Herramientas extra de la web (Equipo 6)
   Todo lo que hay aquí vive en el navegador: no calculamos nada,
   solo preparamos el formulario, exportamos lo que devolvió la API
   y armamos enlaces de solo lectura. El cerebro sigue intacto.
   ============================================================ */

const RAMAS = ["arena", "piedra", "probeta"];

function fusionar(base, cambios) {
  const salida = { ...base, ...cambios };
  for (const rama of RAMAS) {
    if (cambios[rama]) salida[rama] = { ...base[rama], ...cambios[rama] };
  }
  return salida;
}

/* Plantillas típicas: precargan el formulario con valores razonables
   para cada elemento. El usuario puede editar cualquier campo después. */
export const PLANTILLAS = [
  {
    id: "losa",
    nombre: "Losa",
    cambios: {
      descripcion: "losa de concreto", fc: 210, consistencia: "2", tmn: "3",
      probeta: { diametro: 15, altura: 30, numero: 3, desperdicio: 20 },
    },
  },
  {
    id: "viga",
    nombre: "Viga",
    cambios: {
      descripcion: "viga de concreto", fc: 250, consistencia: "2", tmn: "4",
      probeta: { diametro: 15, altura: 30, numero: 3, desperdicio: 20 },
    },
  },
  {
    id: "columna",
    nombre: "Columna",
    cambios: {
      descripcion: "columna de concreto", fc: 300, consistencia: "3", tmn: "4",
      probeta: { diametro: 15, altura: 30, numero: 3, desperdicio: 20 },
    },
  },
  {
    id: "zapata",
    nombre: "Zapata",
    cambios: {
      descripcion: "zapata de concreto", fc: 210, consistencia: "1", tmn: "5",
      probeta: { diametro: 15, altura: 30, numero: 3, desperdicio: 20 },
    },
  },
];

export function aplicarPlantilla(base, id) {
  const plantilla = PLANTILLAS.find((p) => p.id === id);
  return plantilla ? fusionar(base, plantilla.cambios) : base;
}

/* Catálogo de materiales frecuentes en obra: al elegir uno se llenan
   automáticamente sus propiedades en el formulario. */
export const CATALOGOS = {
  cementos: [
    { nombre: "Andino Tipo V · P.E. 3.12", valores: { tipo_cemento: "Andino Tipo V", pe_cemento: 3.12 } },
    { nombre: "Andino Tipo I · P.E. 3.10", valores: { tipo_cemento: "Andino Tipo I", pe_cemento: 3.10 } },
    { nombre: "Pacasmayo Tipo V · P.E. 3.12", valores: { tipo_cemento: "Pacasmayo Tipo V", pe_cemento: 3.12 } },
    { nombre: "Holcim Tipo I · P.E. 3.10", valores: { tipo_cemento: "Holcim Tipo I", pe_cemento: 3.10 } },
  ],
  arenas: [
    {
      nombre: "Arena fina · MF 2.3",
      valores: { arena: { puss: 1500, pucs: 1650, pe: 2.60, mf: 2.3, humedad: 3.0, absorcion: 1.0 } },
    },
    {
      nombre: "Arena media · MF 2.7",
      valores: { arena: { puss: 1580, pucs: 1710, pe: 2.65, mf: 2.7, humedad: 3.5, absorcion: 1.2 } },
    },
    {
      nombre: "Arena gruesa · MF 3.1",
      valores: { arena: { puss: 1650, pucs: 1750, pe: 2.68, mf: 3.1, humedad: 2.0, absorcion: 1.5 } },
    },
  ],
  piedras: [
    { nombre: 'Piedra 1/2" · P.E. 2.60', valores: { piedra: { puss: 1600, pucs: 1700, pe: 2.60, humedad: 0.5, absorcion: 1.0 }, tmn: "2" } },
    { nombre: 'Piedra 3/4" · P.E. 2.62', valores: { piedra: { puss: 1550, pucs: 1660, pe: 2.62, humedad: 0.4, absorcion: 1.0 }, tmn: "3" } },
    { nombre: 'Piedra 1" · P.E. 2.65', valores: { piedra: { puss: 1500, pucs: 1620, pe: 2.65, humedad: 0.4, absorcion: 0.8 }, tmn: "4" } },
  ],
};

export function aplicarCatalogo(base, grupo, indice) {
  const item = CATALOGOS[grupo]?.[indice];
  return item ? fusionar(base, item.valores) : base;
}

/* Codificamos el diseño en la URL para compartirlo sin cuenta.
   Usamos base64url del JSON en UTF-8 (los acentos sobreviven). */
function aBase64Url(texto) {
  const bytes = new TextEncoder().encode(texto);
  let binario = "";
  bytes.forEach((b) => { binario += String.fromCharCode(b); });
  return btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function deBase64Url(codigo) {
  const normalizado = codigo.replace(/-/g, "+").replace(/_/g, "/");
  const binario = atob(normalizado + "=".repeat((4 - (normalizado.length % 4)) % 4));
  const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function codificarCompartir(datos, resultado) {
  return aBase64Url(JSON.stringify({
    v: 1,
    datos,
    entrada: resultado?.datos || {},
    dosificacion: resultado?.dosificacion || {},
  }));
}

export function decodificarCompartir(codigo) {
  try {
    const plano = deBase64Url(codigo);
    return plano?.v === 1 ? plano : null;
  } catch {
    return null;
  }
}

/* Exportamos la ficha como CSV con BOM para que Excel abra los acentos */
export function construirCsv(resultado) {
  const filas = [["Seccion", "Campo", "Valor"]];
  for (const [seccion, objeto] of [
    ["Datos ingresados", resultado?.datos],
    ["Dosificacion", resultado?.dosificacion],
  ]) {
    for (const [clave, valor] of Object.entries(objeto || {})) {
      filas.push([seccion, clave, valor == null ? "" : String(valor)]);
    }
  }
  const celda = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  return "\ufeff" + filas.map((f) => f.map(celda).join(",")).join("\r\n");
}

export function descargarArchivo(nombre, contenido, tipo) {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}

/* Estimador de costo: precios editables por saco, tonelada y m³.
   Las cantidades salen de la dosificación por m³ que calculó el script. */
export const PRECIOS_INICIALES = { cemento: 28, arena: 65, piedra: 75, agua: 3 };

const numero = (v) => parseFloat(String(v ?? "").replace(",", ".")) || 0;

export function calcularCosto(D, precios) {
  const sacos = numero(D?.cemento) / 42.5;
  const arenaT = numero(D?.fino) / 1000;
  const piedraT = numero(D?.grueso) / 1000;
  const aguaM3 = numero(D?.agua_efectiva) / 1000;
  const filas = [
    { nombre: "Cemento", cantidad: sacos, unidad: "sacos", precio: numero(precios.cemento), subtotal: sacos * numero(precios.cemento) },
    { nombre: "Agregado fino", cantidad: arenaT, unidad: "t", precio: numero(precios.arena), subtotal: arenaT * numero(precios.arena) },
    { nombre: "Agregado grueso", cantidad: piedraT, unidad: "t", precio: numero(precios.piedra), subtotal: piedraT * numero(precios.piedra) },
    { nombre: "Agua", cantidad: aguaM3, unidad: "m³", precio: numero(precios.agua), subtotal: aguaM3 * numero(precios.agua) },
  ];
  return { filas, total: filas.reduce((s, f) => s + f.subtotal, 0) };
}

export const money = (v) => "S/ " + (Number(v) || 0).toFixed(2);
