import React, { useMemo } from 'react';

const formatDate = (value) => {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '-';
  return parsed.toLocaleDateString('es-PE');
};

function DashboardCard07({ topClientes = [] }) {
  const clientes = useMemo(() => topClientes ?? [], [topClientes]);

  return (
    <div className="col-span-full xl:col-span-8 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
      <header className="px-5 py-4 border-b border-gray-100 dark:border-gray-700/60">
        <h2 className="font-semibold text-gray-800 dark:text-gray-100">Top clientes</h2>
      </header>
      <div className="p-3">
        <div className="overflow-x-auto">
          <table className="table-auto w-full dark:text-gray-300">
            <thead className="text-xs uppercase text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-700/50 rounded-xs">
              <tr>
                <th className="p-2">
                  <div className="font-semibold text-left">Cliente</div>
                </th>
                <th className="p-2">
                  <div className="font-semibold text-center">Pólizas activas</div>
                </th>
                <th className="p-2">
                  <div className="font-semibold text-center">Última póliza</div>
                </th>
              </tr>
            </thead>
            <tbody className="text-sm font-medium divide-y divide-gray-100 dark:divide-gray-700/60">
              {clientes.length ? (
                clientes.map((cliente) => (
                  <tr key={cliente?.clienteId ?? cliente?.cliente}>
                    <td className="p-2">
                      <div className="text-gray-800 dark:text-gray-100">
                        {cliente?.cliente ?? 'Sin nombre'}
                      </div>
                      <div className="text-xs text-gray-400 dark:text-gray-500">ID: {cliente?.clienteId ?? '-'}</div>
                    </td>
                    <td className="p-2">
                      <div className="text-center">{cliente?.polizasActivas ?? 0}</div>
                    </td>
                    <td className="p-2">
                      <div className="text-center">{formatDate(cliente?.ultimaPoliza)}</div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="p-4 text-center text-gray-500 dark:text-gray-400" colSpan={3}>
                    No hay información disponible.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default DashboardCard07;
