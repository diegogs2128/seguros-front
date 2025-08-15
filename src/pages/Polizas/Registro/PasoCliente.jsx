import React, { useState, useEffect } from "react";
import ApiService from "../../../services/api";
import { MagnifyingGlassIcon, UserIcon } from "@heroicons/react/24/outline";
import Swal from "sweetalert2";

export default function PasoCliente({ clienteSeleccionado, onNext }) {
  const [tiposDocumento, setTiposDocumento] = useState([]);
  const [tipoDocumento, setTipoDocumento] = useState("");
  const [numeroDocumento, setNumeroDocumento] = useState("");
  const [cliente, setCliente] = useState(clienteSeleccionado);
  const [error, setError] = useState("");
  const [tipoDocNombre, setTipoDocNombre] = useState("");
  const maxLenByDoc = {
    DNI: 8,
    RUC: 11,
    CE: 12,
    PASAPORTE: 9,
    DIPLOMATICO: 9,
    CEDULA: 10,
  };

  const onlyNumbersDocs = ["DNI", "RUC", "CE", "CEDULA"];
  const maxLength = maxLenByDoc[tipoDocNombre] ?? 20;
  const onlyNumbers = onlyNumbersDocs.includes(tipoDocNombre);

  useEffect(() => {
    cargarTiposDocumento();
  }, []);

  async function cargarTiposDocumento() {
    const { data } = await ApiService.get("/TipoDocumento/Obtener");
    setTiposDocumento(data);
  }

  async function buscarCliente() {
    setError("");
    if (!tipoDocumento || !numeroDocumento) {
      setError("Completa el tipo y número de documento.");
      setCliente(null);
      return;
    }
    try {
      const { data } = await ApiService.get("/Cliente/ObtenerPorNroDocumento", {
        nroDocumento: numeroDocumento,
        tipoDocumento: tipoDocumento,
      });

      if (!data) {
        setError("No se encontró cliente.");
        setCliente(null);
      } else {
        setCliente(data);
        //onClienteSeleccionado(data);
      }
    } catch {
      setError("No se encontró cliente.");
      setCliente(null);
    }
  }

  function limpiar() {
    setTipoDocumento("");
    setNumeroDocumento("");
    setCliente(null);
    setError("");
    //onClienteSeleccionado(null);
  }

  return (
    <div className="flex flex-col md:flex-row gap-8 bg-white p-6 rounded-xl shadow-lg">
      {/* Buscador */}
      <div className="flex-1">
        <h3 className="text-lg font-semibold mb-4">Buscar cliente</h3>
        <div className="mb-3">
          <label className="text-sm font-medium block mb-1">
            Tipo de Documento
          </label>
          <select
            className="form-select w-full"
            value={tipoDocumento}
            onChange={(e) => {
              const id = e.target.value;
              const nombre =
                tiposDocumento.find((td) => td.id === Number(id))?.nombre || "";
              setTipoDocumento(id);
              setTipoDocNombre(nombre);
              setNumeroDocumento("");
            }}
          >
            <option value="">Seleccione tipo de documento</option>
            {tiposDocumento.map((td) => (
              <option key={td.id} value={td.id}>
                {td.nombre}
              </option>
            ))}
          </select>
        </div>
        <div className="mb-3">
          <label className="text-sm font-medium block mb-1">
            Nro. de Documento
          </label>
          <input
            type="text"
            className="form-input w-full"
            placeholder="Ingresar N° de documento"
            value={numeroDocumento}
            maxLength={maxLength}
            onChange={(e) => {
              let val = e.target.value;
              if (onlyNumbers) {
                val = val.replace(/\D/g, "");
              }
              setNumeroDocumento(val);
            }}
          />
        </div>
        <div className="flex gap-2 mt-2">
          <button
            className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded"
            onClick={buscarCliente}
            type="button"
          >
            <MagnifyingGlassIcon className="w-5 h-5" />
            Buscar
          </button>
          <button
            className="bg-gray-200 px-4 py-2 rounded"
            onClick={limpiar}
            type="button"
          >
            Limpiar
          </button>
        </div>
        {error && <div className="text-red-600 text-sm mt-2">{error}</div>}
      </div>

      {/* Datos del Cliente */}
      <div className="flex-1 bg-gray-50 rounded-xl p-6 flex flex-col">
        <h3 className="text-base font-semibold mb-4 text-cyan-700 flex items-center gap-2">
          <UserIcon className="w-5 h-5" /> Datos del cliente
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="font-medium text-gray-600">Nombre</div>
            <div className="font-semibold text-gray-900">
              {cliente ? (
                cliente.razonSocial
              ) : (
                <span className="text-gray-400">------</span>
              )}
            </div>
          </div>
          <div>
            <div className="font-medium text-gray-600">Teléfono</div>
            <div className="font-semibold text-gray-900">
              {cliente ? (
                cliente.telefono
              ) : (
                <span className="text-gray-400">------</span>
              )}
            </div>
          </div>
          <div>
            <div className="font-medium text-gray-600">Correo</div>
            <div className="font-semibold text-gray-900">
              {cliente ? (
                cliente.email
              ) : (
                <span className="text-gray-400">------</span>
              )}
            </div>
          </div>
          <div>
            <div className="font-medium text-gray-600">Dirección</div>
            <div className="font-semibold text-gray-900">
              {cliente ? (
                cliente.direccion
              ) : (
                <span className="text-gray-400">------</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Botón siguiente */}
      <div className="md:col-span-2 flex justify-end mt-8">
        <button
          className="bg-cyan-600 text-white px-8 py-2 rounded-lg font-semibold shadow-md hover:bg-cyan-700 transition"
          onClick={(e) => {
            e.preventDefault();
            if (!cliente) {
              Swal.fire(
                "Campos obligatorios",
                "Debe seleccionar un cliente",
                "warning"
              );
              return;
            }
            onNext(cliente);
          }}
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}
