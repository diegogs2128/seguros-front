import React, { useEffect, useState } from "react";
import ApiService from "../../services/api";
import { buildMenuTree } from "../../utils/menuHelpers";
import Swal from "sweetalert2";
export default function RolOpciones() {
  const [roles, setRoles] = useState([]);
  const [opciones, setOpciones] = useState([]);
  const [rolId, setRolId] = useState("");
  const [selected, setSelected] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const [rolesRes, opcionesRes] = await Promise.all([
          ApiService.get("/Roles"),
          ApiService.get("/Opcion/Obtener"),
        ]);
        setRoles(rolesRes.data || []);
        const raw = opcionesRes.data || [];
        const normalized = raw.map((o) => ({
          idOpcion: o.idOpcion ?? o.opcionId ?? o.id,
          idPadre: o.idPadre ?? o.padreId ?? o.idPadre,
          nombre: o.nombre,
          children: [],
        }));
        setOpciones(buildMenuTree(normalized));
      } catch (err) {
        setRoles([]);
        setOpciones([]);
      }
    };
    fetchInitial();
  }, []);

  useEffect(() => {
    const fetchSelected = async () => {
      if (!rolId) {
        setSelected(new Set());
        return;
      }
      setLoading(true);
      try {
        const res = await ApiService.get(`/RolOpcion/${rolId}`);
        const ids = Array.isArray(res.data)
          ? res.data.map((o) =>
              typeof o === "object" ? o.idOpcion ?? o.opcionId ?? o.id : o
            )
          : [];
        setSelected(new Set(ids));
      } catch (err) {
        setSelected(new Set());
      }
      setLoading(false);
    };
    fetchSelected();
  }, [rolId]);

  const toggleNode = (node, isChecked, acc = new Set(selected)) => {
    if (isChecked) {
      acc.add(node.idOpcion);
    } else {
      acc.delete(node.idOpcion);
    }
    if (node.children && node.children.length) {
      node.children.forEach((child) => toggleNode(child, isChecked, acc));
    }
    return acc;
  };

  const handleCheck = (node, isChecked) => {
    setSelected(toggleNode(node, isChecked));
  };

  const renderNode = (node) => {
    const checked = selected.has(node.idOpcion);
    return (
      <li key={node.idOpcion} className="ml-4">
        <div className="flex items-center">
          <input
            type="checkbox"
            className="mr-2"
            checked={checked}
            onChange={(e) => handleCheck(node, e.target.checked)}
          />
          <span>{node.nombre}</span>
        </div>
        {node.children && node.children.length > 0 && (
          <ul className="ml-4 mt-1">
            {node.children.map((child) => renderNode(child))}
          </ul>
        )}
      </li>
    );
  };

  const handleSave = async () => {
    if (!rolId) return;
    setSaving(true);
    try {
      var result = await ApiService.post("/RolPermiso/Asignar", {
        IdRol: Number(rolId),
        OpcionesIds: Array.from(selected).map(Number),
      });
      if (result.data) {
        Swal.fire("Registrado", "Roles agregados correctamente.", "success");
        setRolId(null);
      }
    } catch (err) {
      Swal.fire(
        "Error",
        "Ocurrió un error al momento de guardar la información.",
        "error"
      );
      setRolId(null);
    }
    setSaving(false);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-6">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-gray-100">
          Opciones por Rol
        </h1>
      </div>
      <div className="mb-4 max-w-xs">
        <label className="block text-sm font-medium mb-1">Rol</label>
        <select
          value={rolId}
          onChange={(e) => setRolId(e.target.value)}
          className="form-select w-full">
          <option value="">Seleccione...</option>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.nombre}
            </option>
          ))}
        </select>
      </div>
      {loading ? (
        <div className="text-gray-500">Cargando opciones...</div>
      ) : (
        <ul className="border rounded p-4 max-h-[500px] overflow-auto">
          {opciones.map((node) => renderNode(node))}
        </ul>
      )}
      <div className="mt-4">
        <button
          onClick={handleSave}
          disabled={!rolId || saving}
          className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
          {saving ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </div>
  );
}
