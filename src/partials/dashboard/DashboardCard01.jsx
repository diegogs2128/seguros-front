import React, { useMemo } from 'react';
import LineChart from '../../charts/LineChart01';
import { chartAreaGradient } from '../../charts/ChartjsConfig';

// Import utilities
import { adjustColorOpacity, getCssVariable, formatTwoDecimals } from '../../utils/Utils';

const formatPeriodoToDate = (periodo) => {
  if (!periodo) return '01-01-1970';
  const [year, month] = periodo.split('-');
  const safeMonth = month?.padStart(2, '0') ?? '01';
  return `${safeMonth}-01-${year}`;
};

function DashboardCard01({ totalPolizas = 0, polizasMensuales = [] }) {
  const sortedData = useMemo(
    () => [...polizasMensuales].sort((a, b) => (a?.periodo ?? '').localeCompare(b?.periodo ?? '')),
    [polizasMensuales],
  );

  const labels = sortedData.map((item) => formatPeriodoToDate(item?.periodo));
  const values = sortedData.map((item) => Number(item?.totalPolizas ?? 0));

  const chartData = useMemo(() => {
    const safeLabels = labels.length ? labels : ['01-01-1970'];
    const safeValues = values.length ? values : [0];

    return {
      labels: safeLabels,
      datasets: [
        {
          data: safeValues,
          fill: true,
          backgroundColor: function(context) {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            return chartAreaGradient(ctx, chartArea, [
              { stop: 0, color: adjustColorOpacity(getCssVariable('--color-violet-500'), 0) },
              { stop: 1, color: adjustColorOpacity(getCssVariable('--color-violet-500'), 0.2) },
            ]);
          },
          borderColor: getCssVariable('--color-violet-500'),
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 3,
          pointBackgroundColor: getCssVariable('--color-violet-500'),
          pointHoverBackgroundColor: getCssVariable('--color-violet-500'),
          pointBorderWidth: 0,
          pointHoverBorderWidth: 0,
          clip: 20,
          tension: 0.2,
        },
      ],
    };
  }, [labels, values]);

  return (
    <div className="flex flex-col col-span-full sm:col-span-6 xl:col-span-4 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
      <div className="px-5 pt-5">
        <header className="flex justify-between items-start mb-2">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">Pólizas mensuales</h2>
        </header>
        <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase mb-1">Total pólizas</div>
        <div className="flex items-start">
          <div className="text-3xl font-bold text-gray-800 dark:text-gray-100 mr-2">
            {formatTwoDecimals(totalPolizas)}
          </div>
        </div>
      </div>
      <div className="grow max-sm:max-h-[128px] xl:max-h-[128px]">
        <LineChart
          data={chartData}
          width={389}
          height={128}
          valueFormatter={(value) => formatTwoDecimals(value, 'es-PE')}
        />
      </div>
    </div>
  );
}

export default DashboardCard01;
