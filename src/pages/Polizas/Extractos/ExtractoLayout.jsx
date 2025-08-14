import React from "react";
import { useNavigate } from "react-router-dom";

export default function ExtractoLayout({ title, columns, modulo, polizaId }) {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl p-6 shadow">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-semibold">{title}</h1>
        <button
          className="text-sm text-blue-600 hover:underline"
          onClick={() => navigate(`/documentos/${modulo}/${polizaId}`)}
        >
          Documentos
        </button>
      </div>
      <input type="file" accept=".xls,.xlsx" className="mb-4" />
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c}
                  className="px-4 py-2 text-left text-xs font-medium text-gray-500"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {columns.map((c) => (
                <td key={c} className="px-4 py-2">
                  -
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
