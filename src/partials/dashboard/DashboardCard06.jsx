import React, { useMemo } from 'react';
import DoughnutChart from '../../charts/DoughnutChart';

// Import utilities
import { getCssVariable } from '../../utils/Utils';

function DashboardCard06({ clientesPorEjecutivo = [] }) {
  const labels = useMemo(
    () => (clientesPorEjecutivo.length ? clientesPorEjecutivo.map((item) => item?.ejecutivo ?? 'N/A') : ['Sin datos']),
    [clientesPorEjecutivo],
  );

  const values = useMemo(
    () => (clientesPorEjecutivo.length ? clientesPorEjecutivo.map((item) => Number(item?.totalClientes ?? 0)) : [0]),
    [clientesPorEjecutivo],
  );

  const colorPalette = useMemo(
    () => [
      getCssVariable('--color-violet-500'),
      getCssVariable('--color-sky-500'),
      getCssVariable('--color-emerald-500'),
      getCssVariable('--color-amber-500'),
      getCssVariable('--color-rose-500'),
      getCssVariable('--color-indigo-500'),
    ],
    [],
  );

  const hoverPalette = useMemo(
    () => [
      getCssVariable('--color-violet-600'),
      getCssVariable('--color-sky-600'),
      getCssVariable('--color-emerald-600'),
      getCssVariable('--color-amber-600'),
      getCssVariable('--color-rose-600'),
      getCssVariable('--color-indigo-600'),
    ],
    [],
  );

  const datasetColors = useMemo(
    () => values.map((_, index) => colorPalette[index % colorPalette.length]),
    [colorPalette, values],
  );
  const datasetHoverColors = useMemo(
    () => values.map((_, index) => hoverPalette[index % hoverPalette.length]),
    [hoverPalette, values],
  );

  const chartData = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: 'Clientes por ejecutivo',
          data: values,
          backgroundColor: datasetColors,
          hoverBackgroundColor: datasetHoverColors,
          borderWidth: 0,
        },
      ],
    }),
    [labels, values, datasetColors, datasetHoverColors],
  );

  return (
    <div className="flex flex-col col-span-full sm:col-span-6 xl:col-span-4 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
      <header className="px-5 py-4 border-b border-gray-100 dark:border-gray-700/60">
        <h2 className="font-semibold text-gray-800 dark:text-gray-100">Clientes por ejecutivo</h2>
      </header>
      <DoughnutChart data={chartData} width={389} height={260} />
    </div>
  );
}

export default DashboardCard06;
