import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ManualEntryModal from "./ManualEntryModal";

export default function ExtractoLayout({
  title,
  columns,
  modulo,
  polizaId,
  plantillaUrl,
}) {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const handleSave = (data) => {
    setRows((r) => [...r, data]);
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-semibold">{title}</h1>
        <div className="flex items-center gap-4">
          <button
            className="text-sm text-blue-600 hover:underline"
            onClick={() => setModalOpen(true)}
          >
            Registro manual
          </button>
          <button
            className="text-sm text-blue-600 hover:underline"
            onClick={() => navigate(`/documentos/${modulo}/${polizaId}`)}
          >
            Documentos
          </button>
        </div>
      </div>
      <div className="mb-4 flex items-center gap-4">
        <input type="file" accept=".xls,.xlsx" />
        {plantillaUrl && (
          <a
            href={plantillaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:underline"
          >
            Descargar plantilla
          </a>
        )}
      </div>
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
            {rows.length === 0 ? (
              <tr>
                {columns.map((c) => (
                  <td key={c} className="px-4 py-2">-</td>
                ))}
              </tr>
            ) : (
              rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {columns.map((c) => (
                    <td key={c} className="px-4 py-2 text-sm">
                      {row[c]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <ManualEntryModal
        open={modalOpen}
        columns={columns}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
}
