import { PaperClipIcon, PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { Field, Section, TextAreaField } from "./EditFields";

const personaTabs = [
  { key: "conductor", label: "Conductor", multiple: false },
  { key: "copiloto", label: "Copiloto", multiple: false },
  { key: "lesionados", label: "Lesionados", multiple: true },
  { key: "terceros", label: "Terceros", multiple: true },
];

const emptyPersona = () => ({
  nombreCompleto: "",
  documentoIdentidad: "",
  fechaNacimiento: "",
  licenciaConducir: "",
  categoria: "",
  celular: "",
  diagnostico: "",
  centroMedico: "",
  placa: "",
  companiaId: "",
});

export function PersonasInvolucradasEdit({ personas, onChange, onAdd, onRemove }) {
  return (
    <Section title="Personas involucradas">
      <div className="space-y-6">
        {personaTabs.map((tab) => {
          const list = tab.multiple
            ? personas?.[tab.key] || [emptyPersona()]
            : [personas?.[tab.key] || emptyPersona()];

          return (
            <div key={tab.key} className="rounded-lg border border-slate-100 p-4">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-700">{tab.label}</h4>
                {tab.multiple && (
                  <button
                    type="button"
                    onClick={() => onAdd(tab.key)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e8b9c]"
                  >
                    <PlusIcon className="h-4 w-4" /> Agregar
                  </button>
                )}
              </div>
              <div className="space-y-4">
                {list.map((persona, index) => (
                  <div key={`${tab.key}-${index}`} className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <PersonaInput label="Nombre completo" field="nombreCompleto" tab={tab} index={index} persona={persona} onChange={onChange} />
                    <PersonaInput label="Documento" field="documentoIdentidad" tab={tab} index={index} persona={persona} onChange={onChange} />
                    <PersonaInput label="Fecha nacimiento" field="fechaNacimiento" type="date" tab={tab} index={index} persona={persona} onChange={onChange} />
                    <PersonaInput label="Licencia" field="licenciaConducir" tab={tab} index={index} persona={persona} onChange={onChange} />
                    <PersonaInput label="Categoria" field="categoria" tab={tab} index={index} persona={persona} onChange={onChange} />
                    <PersonaInput label="Celular" field="celular" tab={tab} index={index} persona={persona} onChange={onChange} />
                    <PersonaInput label="Diagnostico" field="diagnostico" tab={tab} index={index} persona={persona} onChange={onChange} />
                    <PersonaInput label="Centro medico" field="centroMedico" tab={tab} index={index} persona={persona} onChange={onChange} />
                    <div className="flex gap-2">
                      <PersonaInput label="Placa" field="placa" tab={tab} index={index} persona={persona} onChange={onChange} className="flex-1" />
                      {tab.multiple && list.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onRemove(tab.key, index)}
                          className="mt-6 rounded-lg border border-rose-200 p-2 text-rose-500"
                          title="Eliminar"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function PersonaInput({
  label,
  field,
  tab,
  index,
  persona,
  onChange,
  type = "text",
  className = "",
}) {
  return (
    <div className={className}>
      <label className="text-sm font-medium text-slate-600">{label}</label>
      <input
        type={type}
        value={persona?.[field] || ""}
        onChange={(event) => onChange(tab.key, index, field, event.target.value)}
        className="form-input mt-1 w-full"
      />
    </div>
  );
}

export function ListaDocumentosEdit({ items, draft, onDraftChange, onAdd, onEdit, onRemove }) {
  return (
    <Section title="Lista de documentos">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Field label="Documento" name="documento" form={draft} onChange={(e) => onDraftChange({ ...draft, documento: e.target.value })} />
        <Field label="Fecha recepcion" name="fechaRecepcion" form={draft} onChange={(e) => onDraftChange({ ...draft, fechaRecepcion: e.target.value })} type="date" />
        <Field label="Fecha envio" name="fechaEnvio" form={draft} onChange={(e) => onDraftChange({ ...draft, fechaEnvio: e.target.value })} type="date" />
        <div className="flex items-end">
          <button type="button" onClick={onAdd} className="rounded-lg bg-[#1e8b9c] px-4 py-2 text-sm font-semibold text-white">
            {draft.editIndex >= 0 ? "Actualizar" : "Agregar"}
          </button>
        </div>
      </div>
      <EditTable
        items={items}
        columns={[
          ["documento", "Documento"],
          ["fechaRecepcion", "Recepcion"],
          ["fechaEnvio", "Envio"],
        ]}
        onEdit={onEdit}
        onRemove={onRemove}
      />
    </Section>
  );
}

export function DocumentosAdjuntosEdit({ documentos, onAdd, onRemove }) {
  return (
    <Section title="Documentos del siniestro">
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
        <PaperClipIcon className="h-5 w-5" />
        Adjuntar archivos
        <input type="file" multiple className="hidden" onChange={onAdd} />
      </label>
      <EditTable
        items={documentos}
        columns={[
          ["name", "Archivo"],
          ["type", "Tipo"],
          ["size", "Tamano"],
        ]}
        onRemove={onRemove}
      />
    </Section>
  );
}

export function BitacoraMovimientosEdit({ movimientos, draft, onDraftChange, onAdd, onRemove }) {
  return (
    <Section title="Bitacora de movimientos">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Field label="Gestion" name="gestion" form={draft} onChange={(e) => onDraftChange({ ...draft, gestion: e.target.value })} />
        <Field label="Descripcion" name="descripcion" form={draft} onChange={(e) => onDraftChange({ ...draft, descripcion: e.target.value })} />
        <Field label="Proximo paso" name="proximoPaso" form={draft} onChange={(e) => onDraftChange({ ...draft, proximoPaso: e.target.value })} type="date" />
        <div className="flex items-end">
          <button type="button" onClick={onAdd} className="rounded-lg bg-[#1e8b9c] px-4 py-2 text-sm font-semibold text-white">
            Agregar
          </button>
        </div>
      </div>
      <EditTable
        items={movimientos}
        columns={[
          ["fecha", "Fecha"],
          ["gestion", "Gestion"],
          ["descripcion", "Descripcion"],
          ["proximoPaso", "Proximo paso"],
        ]}
        onRemove={onRemove}
      />
    </Section>
  );
}

export function ObservacionesReparacionEdit({ form, onChange }) {
  return (
    <TextAreaField
      label="Observaciones reparacion"
      name="observacionesReparacion"
      form={form}
      onChange={onChange}
      rows={3}
      className="md:col-span-3"
    />
  );
}

function EditTable({ items = [], columns, onEdit, onRemove }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-lg border border-slate-100">
      <table className="min-w-full divide-y divide-slate-100 text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
          <tr>
            {columns.map(([, label]) => (
              <th key={label} className="px-3 py-2">{label}</th>
            ))}
            <th className="px-3 py-2">Opciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {!items.length ? (
            <tr>
              <td colSpan={columns.length + 1} className="px-3 py-3 text-slate-500">
                Sin registros.
              </td>
            </tr>
          ) : (
            items.map((item, index) => (
              <tr key={item.id ?? index}>
                {columns.map(([key]) => (
                  <td key={key} className="px-3 py-2 text-slate-700">
                    {item[key] || "-"}
                  </td>
                ))}
                <td className="px-3 py-2">
                  <div className="flex gap-2">
                    {onEdit && (
                      <button type="button" onClick={() => onEdit(index)} className="text-[#1e8b9c]">
                        Editar
                      </button>
                    )}
                    {onRemove && (
                      <button type="button" onClick={() => onRemove(index)} className="text-rose-500">
                        Eliminar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
