import React, { useState, useEffect } from "react";
import ModalEditarCupon from "../Registro/ModalEditarCupon";
import { PencilIcon } from "@heroicons/react/24/outline";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import ApiService from "../../../services/api";
const MySwal = withReactContent(Swal);

function sumarMeses(fecha, meses) {
  const date = new Date(fecha);
  date.setMonth(date.getMonth() + meses);
  if (date.getDate() !== new Date(fecha).getDate()) {
    date.setDate(0);
  }
  return date;
}

function formatoISO(date) {
  return date.toISOString().split("T")[0];
}

export default function PasoCupones({ polizaData = {}, onBack, onNext }) {
  debugger;
  const [cuponEditar, setCuponEditar] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const primaTotal = Number(polizaData.PolizaPrima?.PrimaTotal ?? 0);
  const nroCuotas = Number(polizaData.PolizaPrima?.NroCuotas ?? 1);
  const fechaEmision = polizaData.PolizaPrima?.InicioVigencia;
  const nroCuponBase = Number(polizaData.PolizaPrima?.AvisoCobranza ?? "1");
  const Moneda = Number(polizaData.moneda) == 3 ? "S/." : "$";
  const importePorCuota =
    nroCuotas > 0 ? Math.floor((primaTotal / nroCuotas) * 100) / 100 : 0;
  let resto =
    Math.round((primaTotal - importePorCuota * nroCuotas) * 100) / 100;

  const generarCupones = () => {
    if (!fechaEmision || !nroCuponBase) return [];
    let cupones = [];
    for (let i = 0; i < nroCuotas; i++) {
      let importe = importePorCuota;
      if (i === nroCuotas - 1) {
        importe += resto;
        importe = Math.round(importe * 100) / 100;
      }
      const fEmision = sumarMeses(new Date(fechaEmision), i);
      const fVencimiento = sumarMeses(new Date(fechaEmision), i + 1);
      cupones.push({
        nroCupon: String(nroCuponBase + i),
        fechaEmision: formatoISO(fEmision),
        vencimiento: formatoISO(fVencimiento),
        orden: i + 1,
        importe,
      });
    }
    return cupones;
  };

  useEffect(() => {
    setCupones(generarCupones());
  }, [primaTotal, nroCuotas, fechaEmision, nroCuponBase]);
  const [cupones, setCupones] = useState(generarCupones());
  const totalImporte = cupones.reduce(
    (sum, c) => sum + Number(c.importe || 0),
    0
  );
  const handleAbrirModal = (cupon) => {
    setCuponEditar(cupon);
    setModalOpen(true);
  };
  const handleGuardarCupon = (nuevoCupon) => {
    setCupones((prev) =>
      prev.map((c) =>
        c.nroCupon === nuevoCupon.nroCupon ? { ...c, ...nuevoCupon } : c
      )
    );
    setModalOpen(false);
  };

  function toNullableInt(value) {
    if (
      value === undefined ||
      value === null ||
      value === "" ||
      isNaN(Number(value))
    ) {
      return null;
    }
    return Number(value);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await MySwal.fire({
      title: "¿Desea guardar los cupones?",
      text: "Confirme que desea guardar la póliza antes de continuar.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, guardar",
      cancelButtonText: "Cancelar",
      focusCancel: true,
    });

    if (!result.isConfirmed) return;

    MySwal.fire({
      title: "Guardando...",
      allowOutsideClick: false,
      didOpen: () => MySwal.showLoading(),
    });

    try {
      const data = {
        Numero: polizaData.numero || "",
        Certificado: polizaData.certificado || "",
        IdCompania: toNullableInt(polizaData.companiaId),
        IdMoneda: toNullableInt(polizaData.moneda),
        IdTipoVigencia: toNullableInt(polizaData.tipoVigencia),
        FechaEmision: polizaData.fechaEmision,
        FechaInicioVigencia: polizaData.desde,
        FechaFinVigencia: polizaData.hasta,
        FechaSolicitud: polizaData.fechaSolicitud,
        FechaAceptacion: polizaData.fechaAceptacionPoliza,
        FechaEntrega: polizaData.fechaEntregaPoliza,
        IdRamo: toNullableInt(polizaData.ramoId),
        IdProducto: toNullableInt(polizaData.productoId),
        IdEjecutivo: toNullableInt(polizaData.ejecutivoId),
        Descripcion: polizaData.descripcion || "",
        IdGarantia: toNullableInt(polizaData.garantias),
        IdCiudad: toNullableInt(polizaData.ciudadId),
        IdPolizaVinculada: toNullableInt(polizaData.polizaVinculadaId),
        IdPolizaEstado: 1,
        IdCliente: polizaData.idCliente || polizaData.clienteId,

        PolizaColaborador: {
          IdPoliza: 0,
          IdTrabajador: polizaData.PolizaColaboradorComision[0].TrabajadorId,
          PorcentajeComision:
            polizaData.PolizaColaboradorComision[0].PorcentajeComision,
        },
        PolizaComision: {
          IdPoliza: 0,
          IdCompania: toNullableInt(polizaData.PolizaComision.CompaniaId),
          IdProducto: toNullableInt(polizaData.PolizaComision.ProductoId),
          PorcentajeComision: polizaData.PolizaComision.PorcentajeComision,
        },
        PolizaPrima: {
          IdPoliza: 0,
          AvisoCobranza: polizaData.PolizaPrima.AvisoCobranza,
          IdTipo: toNullableInt(polizaData.PolizaPrima.PolizaEstadoId),
          NumeroDocumento: polizaData.PolizaPrima.nroDocumento,
          NumeroCuotas: polizaData.PolizaPrima.NroCuotas,
          PrimaNeta: polizaData.PolizaPrima.PrimaNeta,
          PrimaComercial: polizaData.PolizaPrima.PrimaComercial,
          PrimaTotal: polizaData.PolizaPrima.PrimaTotal,
          PorcentajeGastos: polizaData.PolizaPrima.PorcentajeGastos,
          InicioVigencia: polizaData.PolizaPrima.InicioVigencia,
          FinVigencia: polizaData.PolizaPrima.FinVigencia,
          FechaEmision: polizaData.PolizaPrima.FechaEmision,
          SumaAsegurada: polizaData.PolizaPrima.SumaAsegurada,
          IdFormaPago: toNullableInt(polizaData.PolizaPrima.FormaPago),
          NumeroConvenio: polizaData.PolizaPrima.NroConvenio,
          Motivo: polizaData.PolizaPrima.Motivo,
        },
        PolizaPrimaCuotas:
          cupones?.map((c) => ({
            NumeroCupon: c.nroCupon,
            FechaEmision: c.fechaEmision,
            FechaVencimiento: c.vencimiento,
            Orden: c.orden,
            Importe: c.importe,
          })) || [],
      };

      const response = await ApiService.post("/Poliza/Crear", data);
      const polizaId = response.data?.id ?? response;
      MySwal.close();

      if (polizaId > 0) {
        await MySwal.fire({
          title: "¡Guardado exitoso!",
          text: "La póliza se guardó correctamente.",
          icon: "success",
          confirmButtonText: "Continuar",
        });

        onNext({
          ...polizaData,
          cupones,
          importeTotalCupones: totalImporte,
          polizaId,
        });
      } else {
        await MySwal.fire({
          title: "Error",
          text: "No se pudo registrar la póliza.",
          icon: "error",
        });
      }
    } catch (error) {
      MySwal.close();
      await MySwal.fire({
        title: "Error",
        text:
          error.response?.data?.message ||
          "Ocurrió un error al guardar la póliza. Intente nuevamente.",
        icon: "error",
      });
      // NO avanzas al siguiente paso si falla el guardado.
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="bg-white rounded-xl p-6 shadow">
        <div className="mb-6">
          <label className="text-sm font-medium mb-1">Importe total</label>
          <input
            type="text"
            className="form-input w-full"
            value={totalImporte}
            readOnly
          />
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full border-t">
            <thead>
              <tr className="text-xs text-gray-600">
                <th className="py-2 px-2 text-left font-semibold">
                  NRO. CUPON
                </th>
                <th className="py-2 px-2 text-left font-semibold">
                  FECHA EMISION
                </th>
                <th className="py-2 px-2 text-left font-semibold">
                  VENCIMIENTO
                </th>
                <th className="py-2 px-2 text-left font-semibold">ORDEN</th>
                <th className="py-2 px-2 text-left font-semibold">IMPORTE</th>
                <th className="py-2 px-2"></th>
              </tr>
            </thead>
            <tbody>
              {cupones.map((c, idx) => (
                <tr key={c.nroCupon}>
                  <td className="py-2 px-2">{c.nroCupon}</td>
                  <td className="py-2 px-2">{c.fechaEmision}</td>
                  <td className="py-2 px-2">{c.vencimiento}</td>
                  <td className="py-2 px-2">{c.orden}</td>
                  <td className="py-2 px-2">
                    {Moneda + " " + Number(c.importe).toFixed(2)}
                  </td>
                  <td className="py-2 px-2">
                    <button
                      type="button"
                      onClick={() => handleAbrirModal(c)}
                      className="text-cyan-700 font-semibold"
                      title="Editar">
                      <PencilIcon className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
              <tr>
                <td colSpan={4} className="text-right font-semibold py-2 px-2">
                  TOTAL:
                </td>
                <td className="font-bold py-2 px-2">
                  S/. {totalImporte.toFixed(2)}
                </td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex justify-between mt-8">
        <button
          type="button"
          className="px-5 py-2 rounded bg-gray-200 hover:bg-gray-300"
          onClick={onBack}>
          Anterior
        </button>
        <button
          type="submit"
          className="px-5 py-2 rounded bg-cyan-600 text-white hover:bg-cyan-700 font-semibold">
          Siguiente
        </button>
      </div>
      <ModalEditarCupon
        open={modalOpen}
        cupon={cuponEditar}
        onClose={() => setModalOpen(false)}
        onSave={handleGuardarCupon}
      />
    </form>
  );
}
