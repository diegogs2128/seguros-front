import React, { useMemo } from 'react';
import BarChart from '../../charts/BarChart01';

// Import utilities
import { getCssVariable, formatTwoDecimals } from '../../utils/Utils';

const formatPeriodoToDate = (periodo) => {
  if (!periodo) return '01-01-1970';
  const [year, month] = periodo.split('-');
  const safeMonth = month?.padStart(2, '0') ?? '01';
  return `${safeMonth}-01-${year}`;
};

function DashboardCard04({ reporteMoneda = [] }) {
  const periods = useMemo(() => {
    const uniquePeriods = new Set(reporteMoneda.map((item) => item?.periodo ?? ''));
    return Array.from(uniquePeriods).filter(Boolean).sort();
  }, [reporteMoneda]);

  const currencies = useMemo(() => {
    const uniqueCurrencies = new Set(reporteMoneda.map((item) => item?.monedaCodigo ?? ''));
    return Array.from(uniqueCurrencies).filter(Boolean);
  }, [reporteMoneda]);

  const labels = periods.length ? periods.map((periodo) => formatPeriodoToDate(periodo)) : ['01-01-1970'];

  const colorPalette = useMemo(
    () => [
      {
        background: getCssVariable('--color-violet-500'),
        hover: getCssVariable('--color-violet-600'),
      },
      {
        background: getCssVariable('--color-sky-500'),
        hover: getCssVariable('--color-sky-600'),
      },
      {
        background: getCssVariable('--color-emerald-500'),
        hover: getCssVariable('--color-emerald-600'),
      },
      {
        background: getCssVariable('--color-amber-500'),
        hover: getCssVariable('--color-amber-600'),
      },
    ],
    [],
  );

  const datasets = useMemo(() => {
    if (!currencies.length || !periods.length) {
      return [
        {
          label: 'Sin datos',
          data: [0],
          backgroundColor: getCssVariable('--color-gray-300'),
          hoverBackgroundColor: getCssVariable('--color-gray-400'),
          barPercentage: 0.7,
          categoryPercentage: 0.7,
          borderRadius: 4,
        },
      ];
    }

    return currencies.map((currency, index) => {
      const palette = colorPalette[index % colorPalette.length];
      const data = periods.map((period) => {
        const match = reporteMoneda.find(
          (item) => item?.periodo === period && item?.monedaCodigo === currency,
        );
        return Number(match?.totalPolizas ?? 0);
      });
      return {
        label: currency,
        data,
        backgroundColor: palette.background,
        hoverBackgroundColor: palette.hover,
        barPercentage: 0.7,
        categoryPercentage: 0.7,
        borderRadius: 4,
      };
    });
  }, [colorPalette, currencies, periods, reporteMoneda]);

  const chartData = useMemo(
    () => ({
      labels,
      datasets,
    }),
    [labels, datasets],
  );

  return (
    <div className="flex flex-col col-span-full sm:col-span-6 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
      <header className="px-5 py-4 border-b border-gray-100 dark:border-gray-700/60">
        <h2 className="font-semibold text-gray-800 dark:text-gray-100">Reporte por moneda</h2>
      </header>
      <BarChart
        data={chartData}
        width={595}
        height={248}
        valueFormatter={(value) => formatTwoDecimals(value, 'es-PE')}
      />
    </div>
  );
}

export default DashboardCard04;
