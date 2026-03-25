import React from "react";

const comentarioOptions = [
  { value: "", label: "Seleccione una opción" },
  { value: "dentro_4_horas", label: "Dentro de las primeras 4 horas" },
  { value: "posterior_4_horas", label: "Posterior a las 4 horas" },
];

export default function TransportesDetailsSection({
  form,
  handleChange,
  causalOptions,
  causalesLoading,
  alcoholemiaOptions,
  alcoholemiasLoading,
  requiresAlcoholQuantity,
  comisariaOptions,
  comisariasLoading,
  comisariaQuery,
  handleComisariaChange,
  estadoOptionsNormalized,
  estadosLoading,
  situacionOptions,
  situacionesLoading,
}) {
  return (
    <div className="space-y-8">
      <section>
        <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">Datos de reporte</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-600">Persona declarante</label>
            <input type="text" name="personaDeclarante" value={form.personaDeclarante || ""} onChange={handleChange} className="form-input mt-1 w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Contacto</label>
            <input type="text" name="contactoDeclarante" value={form.contactoDeclarante || ""} onChange={handleChange} className="form-input mt-1 w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Correo</label>
            <input type="email" name="emailContacto" value={form.emailContacto || ""} onChange={handleChange} className="form-input mt-1 w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Fecha aviso al corredor de seguros</label>
            <input type="date" name="fechaAvisoCorredor" value={form.fechaAvisoCorredor || ""} onChange={handleChange} className="form-input mt-1 w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Fecha aviso a la empresa de seguros</label>
            <input type="date" name="fechaAvisoAseguradora" value={form.fechaAvisoAseguradora || ""} onChange={handleChange} className="form-input mt-1 w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Fecha de reporte</label>
            <input type="date" name="fechaReporte" value={form.fechaReporte || ""} onChange={handleChange} className="form-input mt-1 w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Hora de reporte</label>
            <input type="time" name="horaReporte" value={form.horaReporte || ""} onChange={handleChange} className="form-input mt-1 w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Fecha de siniestro <span className="text-red-500">*</span></label>
            <input type="date" name="fechaSiniestro" value={form.fechaSiniestro || ""} onChange={handleChange} className="form-input mt-1 w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Hora de siniestro <span className="text-red-500">*</span></label>
            <input type="time" name="horaSiniestro" value={form.horaSiniestro || ""} onChange={handleChange} className="form-input mt-1 w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Comentario</label>
            <select name="comentarioAviso" value={form.comentarioAviso || ""} onChange={handleChange} className="form-select mt-1 w-full">
              {comentarioOptions.map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">Detalles del siniestro</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div><label className="block text-sm font-medium text-slate-600">Localidad <span className="text-red-500">*</span></label><input type="text" name="localidad" value={form.localidad || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
          <div><label className="block text-sm font-medium text-slate-600">Lugar del evento <span className="text-red-500">*</span></label><input type="text" name="lugarSiniestro" value={form.lugarSiniestro || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
          <div><label className="block text-sm font-medium text-slate-600">Placa</label><input type="text" name="vehiculoPlaca" value={form.vehiculoPlaca || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Causal</label>
            <select name="causalId" value={form.causalId || ""} onChange={handleChange} className="form-select mt-1 w-full" disabled={causalesLoading && !causalOptions.length}>
              <option value="">{causalesLoading ? "Cargando causales..." : "Seleccione una causal"}</option>
              {causalOptions.map((option) => <option key={option.id} value={option.id}>{option.nombre}</option>)}
            </select>
          </div>
          <div className="md:col-span-2"><label className="block text-sm font-medium text-slate-600">Detalle de la pérdida</label><textarea name="observaciones" value={form.observaciones || ""} onChange={handleChange} rows={3} className="form-textarea mt-1 w-full" /></div>
          <div><label className="block text-sm font-medium text-slate-600">Terceros</label><input type="text" name="tercerosDetalle" value={form.tercerosDetalle || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Denuncia</label>
            <select name="tipoDenuncia" value={form.tipoDenuncia || ""} onChange={handleChange} className="form-select mt-1 w-full">
              <option value="">Seleccione una opción</option>
              <option value="corresponde">Corresponde</option>
              <option value="exoneracion">Exoneración</option>
              <option value="no_realizada">No se realizó</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Comisaría</label>
            <input type="text" name="comisariaBusqueda" value={comisariaQuery} onChange={(e) => handleComisariaChange(e.target.value)} list="comisaria-suggestions" className="form-input mt-1 w-full" placeholder={comisariasLoading ? "Buscando comisarías..." : "Escriba para buscar la comisaría"} />
            <datalist id="comisaria-suggestions">{comisariaOptions.map((option) => <option key={option.id} value={`${option.nombre} (${option.id})`}>{option.nombre}</option>)}</datalist>
          </div>
          <div><label className="block text-sm font-medium text-slate-600">Número de denuncia</label><input type="text" name="nroDenuncia" value={form.nroDenuncia || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
          <div><label className="block text-sm font-medium text-slate-600">Fecha de denuncia</label><input type="date" name="fechaDenuncia" value={form.fechaDenuncia || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Alcoholemia</label>
            <select name="alcoholemiaId" value={form.alcoholemiaId || ""} onChange={handleChange} className="form-select mt-1 w-full" disabled={alcoholemiasLoading && !alcoholemiaOptions.length}>
              <option value="">{alcoholemiasLoading ? "Cargando alcoholemias..." : "Seleccione una opción"}</option>
              {alcoholemiaOptions.map((option) => <option key={option.id} value={option.id}>{option.nombre}</option>)}
            </select>
          </div>
          {requiresAlcoholQuantity && <div><label className="block text-sm font-medium text-slate-600">Cantidad de alcohol</label><input type="number" step="0.01" name="cantidadAlcoholemia" value={form.cantidadAlcoholemia || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>}
          <div>
            <label className="block text-sm font-medium text-slate-600">Comentario</label>
            <select name="comentarioDenuncia" value={form.comentarioDenuncia || ""} onChange={handleChange} className="form-select mt-1 w-full">
              {comentarioOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </div>
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">Ajustador</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-600">Nombre del ajustador</label>
            <input
              type="text"
              name="ajustadorNombre"
              value={form.ajustadorNombre || ""}
              onChange={handleChange}
              className="form-input mt-1 w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Email ajustador</label>
            <input
              type="email"
              name="ajustadorEmail"
              value={form.ajustadorEmail || ""}
              onChange={handleChange}
              className="form-input mt-1 w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Teléfono ajustador</label>
            <input
              type="text"
              name="ajustadorTelefono"
              value={form.ajustadorTelefono || ""}
              onChange={handleChange}
              className="form-input mt-1 w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Fecha con doc. completa sin ajustador</label>
            <input
              type="date"
              name="fechaDocCompletaSinAjustador"
              value={form.fechaDocCompletaSinAjustador || ""}
              onChange={handleChange}
              className="form-input mt-1 w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Fecha con doc. completa con ajustador</label>
            <input
              type="date"
              name="fechaDocCompletaConAjustador"
              value={form.fechaDocCompletaConAjustador || ""}
              onChange={handleChange}
              className="form-input mt-1 w-full"
            />
          </div>
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">Datos del trámite</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-600">Estado</label>
            <select
              name="estadoSiniestroId"
              value={form.estadoSiniestroId || ""}
              onChange={handleChange}
              className="form-select mt-1 w-full"
              disabled={estadosLoading && !estadoOptionsNormalized.length}
            >
              <option value="">
                {estadosLoading ? "Cargando estados..." : "Seleccione un estado"}
              </option>
              {estadoOptionsNormalized.map((estado) => <option key={estado.id} value={estado.id}>{estado.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600">Situación</label>
            <select name="situacionEventoId" value={form.situacionEventoId || ""} onChange={handleChange} className="form-select mt-1 w-full" disabled={situacionesLoading && !situacionOptions.length}>
              <option value="">{situacionesLoading ? "Cargando situaciones..." : "Seleccione una situación"}</option>
              {situacionOptions.map((option) => <option key={option.id} value={option.id}>{option.nombre}</option>)}
            </select>
          </div>
          <div><label className="block text-sm font-medium text-slate-600">Importe del siniestro</label><input type="number" step="0.01" name="importeSiniestro" value={form.importeSiniestro || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
          <div><label className="block text-sm font-medium text-slate-600">Deducible aplicado</label><input type="text" name="deducibleDescripcion" value={form.deducibleDescripcion || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
          <div><label className="block text-sm font-medium text-slate-600">Beneficiario</label><input type="text" name="beneficiario" value={form.beneficiario || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
          <div><label className="block text-sm font-medium text-slate-600">Fecha de pago de indemnización</label><input type="date" name="fechaPagoIndemnizacion" value={form.fechaPagoIndemnizacion || ""} onChange={handleChange} className="form-input mt-1 w-full" /></div>
        </div>
      </section>
    </div>
  );
}
