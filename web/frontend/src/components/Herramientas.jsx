/* ============================================================
   Herramientas extra de la interfaz (Equipo 6)
   Plantillas y catálogo para llenar el formulario más rápido,
   resumen imprimible, enlace de solo lectura, CSV, estimador de
   costo y comparador de diseños guardados.
   ============================================================ */
import React, { useState } from "react";
import {
  PLANTILLAS,
  aplicarPlantilla,
  CATALOGOS,
  aplicarCatalogo,
  codificarCompartir,
  construirCsv,
  descargarArchivo,
  calcularCosto,
  PRECIOS_INICIALES,
  money,
} from "../lib/herramientas";

/* Bloque que va encima del formulario: un clic precarga los valores
   típicos y los desplegables aplican materiales del catálogo. */
export function Plantillas({ datos, setDatos }) {
  const [nota, setNota] = useState("");

  function usar(id, nombre) {
    setDatos(aplicarPlantilla(datos, id));
    setNota("Plantilla \"" + nombre + "\" aplicada. Revisa los campos antes de calcular.");
  }

  function catalogo(grupo, indice, nombre) {
    setDatos(aplicarCatalogo(datos, grupo, indice));
    setNota("Material \"" + nombre + "\" aplicado al formulario.");
  }

  const selector = (grupo, etiqueta) => (
    <label className="catalogo">
      <span>{etiqueta}</span>
      <select value="" onChange={(e) => {
        const i = e.target.value;
        if (i !== "") catalogo(grupo, Number(i), CATALOGOS[grupo][i].nombre);
      }}>
        <option value="">Elegir material…</option>
        {CATALOGOS[grupo].map((m, i) => <option key={m.nombre} value={i}>{m.nombre}</option>)}
      </select>
    </label>
  );

  return (
    <section className="herramientas">
      <div className="herramientas-cab">
        <h2>Atajos para llenar el formulario</h2>
        <span className="ref">OPCIONAL</span>
      </div>
      <div className="plantillas">
        {PLANTILLAS.map((p) => (
          <button key={p.id} className="plantilla" onClick={() => usar(p.id, p.nombre)}>
            <b>{p.nombre}</b>
            <small>f'c {p.cambios.fc} · TMN {p.cambios.tmn}</small>
          </button>
        ))}
      </div>
      <div className="catalogos">
        {selector("cementos", "Cemento")}
        {selector("arenas", "Arena")}
        {selector("piedras", "Piedra")}
      </div>
      {nota && <p className="herramientas-nota">✓ {nota}</p>}
    </section>
  );
}

/* Barra de acciones y ventanas de las herramientas de salida */
export function Herramientas({ datos, resultado, misDisenos, abrirMisDisenos }) {
  const [verResumen, setVerResumen] = useState(false);
  const [verCosto, setVerCosto] = useState(false);
  const [verComparar, setVerComparar] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [precios, setPrecios] = useState(PRECIOS_INICIALES);
  const [par, setPar] = useState(["", ""]);
  const D = resultado?.dosificacion || {};
  const entrada = resultado?.datos || {};
  const costo = calcularCosto(D, precios);

  async function compartir() {
    const codigo = codificarCompartir(datos, resultado);
    const url = window.location.origin + window.location.pathname + "?c=" + codigo;
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 4000);
    } catch {
      window.prompt("Copia este enlace de solo lectura:", url);
    }
  }

  const seleccionados = par.map((id) => misDisenos.find((d) => d.id === id));
  const filasComparar = [
    ["f'c (kg/cm²)", "fc"], ["f'cr (kg/cm²)", "fcr"], ["Relación a/c", "ac"],
    ["Cemento (kg/m³)", "cemento"], ["Agregado fino (kg/m³)", "fino"],
    ["Agregado grueso (kg/m³)", "grueso"], ["Agua efectiva (lt/m³)", "agua_efectiva"],
    ["Proporción 1 : fino : grueso", "prop_fino"], ["Volumen probetas (m³)", "v_total"],
  ];

  return (
    <section className="herramientas salida">
      <div className="herramientas-cab">
        <h2>Herramientas del diseño</h2>
        <span className="ref">SIN TOCAR EL CEREBRO</span>
      </div>
      <div className="botones-herramienta">
        <button className="mini-boton" onClick={() => setVerResumen(true)}>📄 Resumen PDF</button>
        <button className="mini-boton" onClick={compartir}>🔗 {copiado ? "Enlace copiado" : "Compartir"}</button>
        <button className="mini-boton" onClick={() => descargarArchivo(
          "dosificacion-aci211.csv", construirCsv(resultado), "text/csv;charset=utf-8")}>⬇️ CSV</button>
        <button className="mini-boton" onClick={() => setVerCosto(true)}>💰 Costo estimado</button>
        <button className="mini-boton" onClick={() => {
          if (misDisenos.length < 2) abrirMisDisenos();
          else setVerComparar(true);
        }}>🔀 Comparar diseños</button>
      </div>

      {/* -------- resumen de una página (imprimir / guardar PDF) -------- */}
      {verResumen && (
        <div className="modal-fondo resumen-fondo" onClick={() => setVerResumen(false)}>
          <div className="modal modal-ancho resumen-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-cab sin-imprimir">
              <h3>Resumen de una página</h3>
              <button className="modal-x" onClick={() => setVerResumen(false)}>×</button>
            </div>
            <div className="resumen-hoja">
              <h1>Diseño de mezclas de concreto · ACI 211</h1>
              <p className="resumen-sub">
                {entrada["Descripcion"] || "Diseño de concreto"} · f'c {D.fc || "—"} kg/cm² ·
                f'cr {D.fcr || "—"} kg/cm² · relación a/c {D.ac || "—"}
              </p>
              <h2>Dosificación por m³</h2>
              <table className="tabla">
                <tbody>
                  <tr><td className="nombre">Cemento Portland</td><td className="dato">{D.cemento || "—"} kg · {D.sacos || "—"} sacos</td></tr>
                  <tr><td className="nombre">Agregado fino</td><td className="dato">{D.fino || "—"} kg</td></tr>
                  <tr><td className="nombre">Agregado grueso</td><td className="dato">{D.grueso || "—"} kg</td></tr>
                  <tr><td className="nombre">Agua efectiva</td><td className="dato">{D.agua_efectiva || "—"} lt</td></tr>
                </tbody>
              </table>
              <h2>Dosificación para probetas</h2>
              <table className="tabla">
                <tbody>
                  <tr><td className="nombre">Cemento</td><td className="dato">{D.cant_cemento || "—"} kg · {D.num_sacos || "—"} sacos</td></tr>
                  <tr><td className="nombre">Agregado fino</td><td className="dato">{D.cant_fino || "—"} kg</td></tr>
                  <tr><td className="nombre">Agregado grueso</td><td className="dato">{D.cant_grueso || "—"} kg</td></tr>
                  <tr><td className="nombre">Agua efectiva</td><td className="dato">{D.cant_agua || "—"} lt</td></tr>
                </tbody>
              </table>
              <p className="resumen-nota">
                Proporción en peso 1 : {D.prop_fino || "—"} : {D.prop_grueso || "—"} ·
                consistencia {D.consistencia || "—"} ({D.slump_rango || "—"}) ·
                volumen total {D.v_total || "—"} m³ ·
                desperdicio {entrada["PROBETA - Desperdicio (%)"] || "—"}% ·
                {entrada["PROBETA - Numero"] || "—"} probetas.
              </p>
              <p className="resumen-pie">Equipo 6 · Tecnología del Concreto · método ACI 211.1</p>
            </div>
            <div className="resumen-acciones sin-imprimir">
              <button className="boton" onClick={() => window.print()}>🖨️ Imprimir / guardar PDF</button>
            </div>
          </div>
        </div>
      )}

      {/* -------- estimador de costo -------- */}
      {verCosto && (
        <div className="modal-fondo" onClick={() => setVerCosto(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-cab">
              <h3>Costo estimado por m³</h3>
              <button className="modal-x" onClick={() => setVerCosto(false)}>×</button>
            </div>
            <p className="modal-sub">Edita los precios de referencia con los de tu zona.</p>
            <div className="precios">
              {[
                ["cemento", "S/ por saco de 42.5 kg"],
                ["arena", "S/ por tonelada"],
                ["piedra", "S/ por tonelada"],
                ["agua", "S/ por m³"],
              ].map(([clave, etiqueta]) => (
                <label className="campo" key={clave}>
                  <span>{etiqueta}</span>
                  <input type="number" step="0.01" value={precios[clave]}
                    onChange={(e) => setPrecios((p) => ({ ...p, [clave]: e.target.value }))} />
                </label>
              ))}
            </div>
            <table className="tabla">
              <thead><tr><th>Material</th><th className="der">Cantidad</th><th className="der">Subtotal</th></tr></thead>
              <tbody>
                {costo.filas.map((f) => (
                  <tr key={f.nombre}>
                    <td className="nombre">{f.nombre}</td>
                    <td className="dato">{f.cantidad.toFixed(3)} {f.unidad}</td>
                    <td className="dato">{money(f.subtotal)}</td>
                  </tr>
                ))}
                <tr className="total"><td className="nombre">Total por m³</td>
                  <td className="dato" /><td className="dato">{money(costo.total)}</td></tr>
              </tbody>
            </table>
            <p className="modal-sub">No incluye mano de obra, transporte ni utilidades.</p>
          </div>
        </div>
      )}

      {/* -------- comparador de dos diseños guardados -------- */}
      {verComparar && (
        <div className="modal-fondo" onClick={() => setVerComparar(false)}>
          <div className="modal modal-ancho" onClick={(e) => e.stopPropagation()}>
            <div className="modal-cab">
              <h3>Comparar dos diseños</h3>
              <button className="modal-x" onClick={() => setVerComparar(false)}>×</button>
            </div>
            <div className="catalogos">
              {[0, 1].map((i) => (
                <label className="catalogo" key={i}>
                  <span>Diseño {i + 1}</span>
                  <select value={par[i]} onChange={(e) => setPar((p) => {
                    const nuevo = [...p];
                    nuevo[i] = e.target.value;
                    return nuevo;
                  })}>
                    <option value="">Elegir…</option>
                    {misDisenos.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.descripcion || "Sin descripción"} · f'c {d.fc ?? "—"}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            {seleccionados[0] && seleccionados[1] ? (
              <table className="tabla comparar">
                <thead><tr><th>Concepto</th><th className="der">Diseño 1</th><th className="der">Diseño 2</th></tr></thead>
                <tbody>
                  {filasComparar.map(([etiqueta, clave]) => (
                    <tr key={clave}>
                      <td className="nombre">{etiqueta}</td>
                      <td className="dato">{seleccionados[0].dosificacion?.[clave] ?? "—"}</td>
                      <td className="dato">{seleccionados[1].dosificacion?.[clave] ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="modal-sub">Selecciona dos diseños del historial para verlos lado a lado.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
