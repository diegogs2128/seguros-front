import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Tooltip from '../../components/Tooltip';
import { chartAreaGradient } from '../../charts/ChartjsConfig';
import RealtimeChart from '../../charts/RealtimeChart';

import ApiService, { API_BASE_URL } from '../../services/api';

// Import utilities
import { adjustColorOpacity, getCssVariable, formatTwoDecimals } from '../../utils/Utils';

const POLIZAS_ENDPOINT = '/Dashboard/PolizasRecientes';
const POLIZAS_WEBSOCKET_PATH = '/ws/polizas-recientes';
const MAX_POINTS = 50;

const extractPolizasRecientes = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

const normalizePolizas = (items = []) =>
  items
    .map((item) => {
      const fecha = item?.fecha ? new Date(item.fecha) : null;
      const totalPolizas = Number(item?.totalPolizas ?? 0);
      if (!fecha || Number.isNaN(fecha.valueOf()) || Number.isNaN(totalPolizas)) {
        return null;
      }
      return {
        fecha,
        totalPolizas,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.fecha.getTime() - b.fecha.getTime())
    .slice(-MAX_POINTS);

const arePolizasEqual = (a = [], b = []) => {
  if (a.length !== b.length) return false;
  return a.every(
    (item, index) =>
      item.fecha.getTime() === b[index].fecha.getTime() &&
      item.totalPolizas === b[index].totalPolizas,
  );
};

const buildWebSocketUrl = () => {
  try {
    const apiUrl = new URL(API_BASE_URL);
    const protocol = apiUrl.protocol === 'https:' ? 'wss:' : 'ws:';
    return new URL(`${protocol}//${apiUrl.host}${POLIZAS_WEBSOCKET_PATH}`);
  } catch (error) {
    if (typeof window !== 'undefined') {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      return new URL(`${protocol}//${window.location.host}${POLIZAS_WEBSOCKET_PATH}`);
    }
  }
  return null;
};

function DashboardCard05() {
  const [polizasRecientes, setPolizasRecientes] = useState([]);

  const formatPolizasValue = useCallback(
    (value) => formatTwoDecimals(value, 'es-PE'),
    [],
  );

  const updatePolizas = useCallback((items) => {
    const normalized = normalizePolizas(items);
    setPolizasRecientes((prev) => (arePolizasEqual(prev, normalized) ? prev : normalized));
  }, []);

  useEffect(() => {
    let isSubscribed = true;

    const fetchPolizasRecientes = async () => {
      try {
        const response = await ApiService.get(POLIZAS_ENDPOINT);
        if (isSubscribed) {
          updatePolizas(extractPolizasRecientes(response));
        }
      } catch (error) {
        console.error('Error al obtener las pólizas recientes', error);
      }
    };

    fetchPolizasRecientes();

    return () => {
      isSubscribed = false;
    };
  }, [updatePolizas]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    let socket;
    let reconnectTimer;
    let active = true;

    const connect = () => {
      if (!active) return;

      const url = buildWebSocketUrl();
      if (!url) return;

      const token = localStorage.getItem('token');
      if (token) {
        url.searchParams.set('access_token', token);
      }

      socket = new WebSocket(url.toString());

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          updatePolizas(extractPolizasRecientes(payload));
        } catch (error) {
          console.error('Error al procesar el mensaje de pólizas recientes', error);
        }
      };

      socket.onerror = (error) => {
        console.error('Error en el websocket de pólizas recientes', error);
      };

      socket.onclose = () => {
        if (!active) return;
        reconnectTimer = window.setTimeout(connect, 10000);
      };
    };

    connect();

    return () => {
      active = false;
      if (reconnectTimer) {
        window.clearTimeout(reconnectTimer);
      }
      if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
        socket.close(1000, 'Component unmounted');
      }
    };
  }, [updatePolizas]);

  const chartData = useMemo(() => {
    const labels = polizasRecientes.length
      ? polizasRecientes.map((item) => item.fecha)
      : [new Date()];

    const values = polizasRecientes.length
      ? polizasRecientes.map((item) => item.totalPolizas)
      : [0];

    return {
      labels,
      datasets: [
        {
          data: values,
          fill: true,
          backgroundColor: function (context) {
            const { ctx, chartArea } = context.chart;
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
  }, [polizasRecientes]);

  const yAxisBounds = useMemo(() => {
    if (!polizasRecientes.length) {
      return { min: 0, max: 10 };
    }

    const values = polizasRecientes.map((item) => item.totalPolizas);
    const min = Math.min(...values);
    const max = Math.max(...values);

    if (min === max) {
      const padding = min === 0 ? 1 : Math.max(min * 0.1, 1);
      return {
        min: Math.max(min - padding, 0),
        max: max + padding,
      };
    }

    const range = max - min;
    const padding = range * 0.2;

    return {
      min: Math.max(min - padding, 0),
      max: max + padding,
    };
  }, [polizasRecientes]);

  const timeConfig = useMemo(
    () => ({
      parser: 'YYYY-MM-DDTHH:mm:ss',
      unit: 'day',
      tooltipFormat: 'MMM DD, YYYY',
      displayFormats: {
        day: 'MMM DD',
      },
    }),
    [],
  );

  return (
    <div className="flex flex-col col-span-full sm:col-span-6 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
      <header className="px-5 py-4 border-b border-gray-100 dark:border-gray-700/60 flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">Pólizas recientes</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Actualización automática cada 10 segundos</p>
        </div>
        <Tooltip className="ml-2">
          <div className="text-xs text-center whitespace-nowrap">
            Transmisión en vivo desde el servicio de dashboard
          </div>
        </Tooltip>
      </header>
      <RealtimeChart
        data={chartData}
        width={595}
        height={248}
        valueFormatter={formatPolizasValue}
        timeConfig={timeConfig}
        ySuggestedMin={yAxisBounds.min}
        ySuggestedMax={yAxisBounds.max}
      />
    </div>
  );
}

export default DashboardCard05;
