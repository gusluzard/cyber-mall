import React from 'react';
import { useEquipment } from '../context/EquipmentContext';
import EquipmentTable from '../components/EquipmentTable';

export default function EquiposPage() {
  const { equipos, dailyRevenue } = useEquipment();

  // Calcular métricas
  const pcLibres = equipos.filter(eq => eq.estado === 'Disponible').length;
  const pcOcupadas = equipos.filter(eq => eq.estado === 'Ocupado').length;
  const ocupacionPorcentaje = ((pcOcupadas / 5) * 100).toFixed(0);

  return (
    <>
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-lg mb-xl">
        <div>
          <h2 className="font-headline-lg text-headline-lg font-semibold text-primary">Gestión de Equipos</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">Monitoreo en tiempo real de terminales y periféricos.</p>
        </div>
        <div className="flex items-center gap-md">
          <select className="bg-white border border-outline-variant rounded-lg font-label-md text-label-md py-sm pl-md pr-lg focus:ring-primary focus:border-primary">
            <option>Todos los estados</option>
            <option>Disponible</option>
            <option>Ocupado</option>
            <option>Mantenimiento</option>
          </select>
          <button className="bg-surface-container-high text-primary font-bold px-lg py-sm rounded-lg flex items-center gap-sm hover:bg-surface-variant transition-all">
            <span className="material-symbols-outlined text-[20px]" data-icon="filter_list">filter_list</span>
            <span className="font-label-md text-label-md">Filtros</span>
          </button>
        </div>
      </div>

      <EquipmentTable />

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-lg mt-2xl">
        <div className="bg-white p-xl rounded-xl border border-outline-variant flex items-center justify-between">
          <div>
            <p className="font-label-md text-label-md text-on-surface-variant">PC Libres</p>
            <h3 className="font-metrics-lg text-metrics-lg text-primary">{pcLibres.toString().padStart(2, '0')}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
            <span className="material-symbols-outlined" data-icon="check_circle">check_circle</span>
          </div>
        </div>
        <div className="bg-white p-xl rounded-xl border border-outline-variant flex items-center justify-between">
          <div>
            <p className="font-label-md text-label-md text-on-surface-variant">Ocupación</p>
            <h3 className="font-metrics-lg text-metrics-lg text-primary">{ocupacionPorcentaje}%</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
            <span className="material-symbols-outlined" data-icon="group">group</span>
          </div>
        </div>
        <div className="bg-white p-xl rounded-xl border border-outline-variant flex items-center justify-between">
          <div>
            <p className="font-label-md text-label-md text-on-surface-variant">Ingresos hoy</p>
            <h3 className="font-metrics-lg text-metrics-lg text-primary">${dailyRevenue.toFixed(2)}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-primary">
            <span className="material-symbols-outlined" data-icon="payments">payments</span>
          </div>
        </div>
      </div>
    </>
  );
}
