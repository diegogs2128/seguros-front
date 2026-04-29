import React from "react";
import { PlusIcon } from "@heroicons/react/24/outline";

const comentarioOptions = [
  { value: "", label: "Seleccione una opción" },
  { value: "dentro_4_horas", label: "Dentro de las primeras 4 horas" },
  { value: "posterior_4_horas", label: "Posterior a las 4 horas" },
];

export default function SiniestroDetalles({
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
  placaOptions = [],
  placaLoading = false,
  vehiculosLoading = false,
  allowCreateCausal = false,
  onCreateCausal,
  onCreatePlaca,
  polizaId, 
}) {
  const getVehiculoPlaca = (vehiculo) =>
    vehiculo?.placa ??
    vehiculo?.Placa ??
    vehiculo?.vehiculoPlaca ??
    vehiculo?.VehiculoPlaca ??
    "";

  const getVehiculoLabel = (vehiculo) => {
    const placa = getVehiculoPlaca(vehiculo);
    const detalles = [
      vehiculo?.marca ?? vehiculo?.Marca,
      vehiculo?.modelo ?? vehiculo?.Modelo,
      vehiculo?.anio ?? vehiculo?.Anio ?? vehiculo?.anioFabricacion,
    ]
      .filter(Boolean)
      .join(" - ");
    return detalles ? `${placa} | ${detalles}` : placa;
  };

  return (
    <section>
      <h3 className="mb-4 text-lg font-semibold text-slate-700 dark:text-slate-100">
        Detalles del siniestro
      </h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Localidad <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="localidad"
            value={form.localidad || ""}
            onChange={handleChange}
            className="form-input mt-1 w-full"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Lugar del evento <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="lugarSiniestro"
            value={form.lugarSiniestro || ""}
            onChange={handleChange}
            className="form-input mt-1 w-full"
          />
        </div>        
        <div>
          <div className="flex items-center justify-between gap-2">
            <label className="block text-sm font-medium text-slate-600">Causal</label>
            {allowCreateCausal && (
              <button
                type="button"
                onClick={onCreateCausal}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e8b9c] transition hover:text-[#176d7a]"
              >
                <PlusIcon className="h-4 w-4" />
                Nueva causal
              </button>
            )}
          </div>
          <select
            name="causalId"
            value={form.causalId || ""}
            onChange={handleChange}
            className="form-select mt-1 w-full"
            disabled={causalesLoading && !causalOptions.length}
          >
            <option value="">
              {causalesLoading ? "Cargando causales..." : "Seleccione una causal"}
            </option>
            {causalOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <div className="flex items-center justify-between gap-2">
            <label className="block text-sm font-medium text-slate-600">Placa</label>
            <button type="button" onClick={onCreatePlaca} className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e8b9c] transition hover:text-[#176d7a]" >
              <PlusIcon className="h-4 w-4" />Nueva Placa
            </button>
          </div>
            
            <input
              type="text"
              name="vehiculoPlacaDetalleSiniestro"
              value={form.vehiculoPlacaDetalleSiniestro || ""}
              onChange={handleChange}
              list="vehiculo-placa-suggestions"
              className="form-input mt-1 w-full"
              placeholder={
                placaLoading || vehiculosLoading
                  ? "Buscando placas..."
                  : "Ingrese o seleccione la placa"
              }
            />
            <datalist id="vehiculo-placa-suggestions">
              {placaOptions.map((option, index) => {
                const placa = getVehiculoPlaca(option);
                if (!placa) return null;
                return (
                  <option
                    key={`${placa}-${index}`}
                    value={placa}
                    label={getVehiculoLabel(option)}
                  />
                );
              })}
            </datalist>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-600">
            Detalle de la pérdida
          </label>
          <textarea
            name="detallePerdida"
            value={form.detallePerdida || ""}
            onChange={handleChange}
            rows={3}
            className="form-textarea mt-1 w-full"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">Terceros</label>
          <input
            type="text"
            name="tercerosDetalleSiniestro"
            value={form.tercerosDetalleSiniestro || ""}
            onChange={handleChange}
            className="form-input mt-1 w-full"
          />
        </div>

        {/* Después de "gravedad", deben ir "denuncia", "comisaría", "número de denuncia", "fecha de denuncia", "comentario", "alcoholemia", "cantidad de alcohol" y "comentario". */}

        <div>
          <label className="block text-sm font-medium text-slate-600">Gravedad</label>
          <input
            type="text"
            name="gravedadDetalleSiniestro"
            value={form.gravedadDetalleSiniestro || ""}
            onChange={handleChange}
            className="form-input mt-1 w-full"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">Denuncia</label>
          <select
            name="tipoDenuncia"
            value={form.tipoDenuncia || ""}
            onChange={handleChange}
            className="form-select mt-1 w-full"
          >
            <option value="">Seleccione una opción</option>
            <option value="corresponde">Corresponde</option>
            <option value="exoneracion">Exoneración</option>
            <option value="no_realizada">No se realizó</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">Comisaría</label>
          <input
            type="text"
            name="comisariaBusqueda"
            value={comisariaQuery}
            onChange={(e) => handleComisariaChange(e.target.value)}
            list="comisaria-suggestions"
            className="form-input mt-1 w-full"
            placeholder={
              comisariasLoading
                ? "Buscando comisarías..."
                : "Escriba para buscar la comisaría"
            }
            disabled={comisariasLoading && !comisariaOptions.length}
          />
          <datalist id="comisaria-suggestions">
            {comisariaOptions.map((option) => (
              <option key={option.id} value={`${option.nombre} (${option.id})`}>
                {option.nombre}
              </option>
            ))}
          </datalist>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Número de denuncia
          </label>
          <input
            type="text"
            name="nroDenuncia"
            value={form.nroDenuncia || ""}
            onChange={handleChange}
            className="form-input mt-1 w-full"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Fecha de denuncia
          </label>
          <input
            type="date"
            name="fechaDenuncia"
            value={form.fechaDenuncia || ""}
            onChange={handleChange}
            className="form-input mt-1 w-full"
          />
        </div>        
        <div>
          <label className="block text-sm font-medium text-slate-600">Alcoholemia</label>
          <select
            name="alcoholemiaId"
            value={form.alcoholemiaId || ""}
            onChange={handleChange}
            className="form-select mt-1 w-full"
            disabled={alcoholemiasLoading && !alcoholemiaOptions.length}
          >
            <option value="">
              {alcoholemiasLoading ? "Cargando alcoholemias..." : "Seleccione una opción"}
            </option>
            {alcoholemiaOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">
            Cantidad de alcohol
          </label>
          <input
            type="number"
            step="0.01"
            name="cantidadAlcoholemia"
            value={form.cantidadAlcoholemia || ""}
            onChange={handleChange}
            className="form-input mt-1 w-full"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600">Comentario</label>
          <select
            name="comentarioDenuncia"
            value={form.comentarioDenuncia || ""}
            onChange={handleChange}
            className="form-select mt-1 w-full"
          >
            {comentarioOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        
      </div>
    </section>
  );
}
