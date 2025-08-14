import React from "react";

const columns = ["Unidad", "Placa", "Marca", "Modelo", "Año"];

export default function VehicularUnidades() {
  return (
    <div className="bg-white rounded-xl p-6 shadow">
      <h1 className="text-lg font-semibold mb-4">Vehicular Unidades</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c}
                  className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {columns.map((c) => (
                <td key={c} className="px-4 py-2">-</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

