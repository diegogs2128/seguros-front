import React, { useState, useEffect } from "react";

import FilterButton from "../components/DropdownFilter";
import Datepicker from "../components/Datepicker";
import ApiService from "../services/api";

function Dashboard() {
  const [stats, setStats] = useState({
    clientes: 0,
    productos: 0,
    polizas: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const clientesRes = await ApiService.get("/Cliente", { page: 1, pageSize: 1 });
        const productosRes = await ApiService.get("/Producto", { page: 1, pageSize: 1 });
        const polizasRes = await ApiService.get("/Poliza", { page: 1, pageSize: 1 });
        setStats({
          clientes: clientesRes.total || 0,
          productos: productosRes.total || 0,
          polizas: polizasRes.total || 0,
        });
      } catch {
        setStats({ clientes: 0, productos: 0, polizas: 0 });
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
        <main className="grow">
          <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
            {/* Dashboard actions */}
            <div className="sm:flex sm:justify-between sm:items-center mb-8">
              {/* Left: Title */}
              <div className="mb-4 sm:mb-0">
                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                  Dashboard
                </h1>
              </div>
              <div className="grid grid-flow-col sm:auto-cols-max justify-start sm:justify-end gap-2">
                <FilterButton align="right" />
                <Datepicker align="right" />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                <div className="text-sm text-gray-500 dark:text-gray-400">Clientes</div>
                <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                  {stats.clientes}
                </div>
              </div>
              <div className="p-4 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                <div className="text-sm text-gray-500 dark:text-gray-400">Productos</div>
                <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                  {stats.productos}
                </div>
              </div>
              <div className="p-4 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                <div className="text-sm text-gray-500 dark:text-gray-400">Pólizas</div>
                <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                  {stats.polizas}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
