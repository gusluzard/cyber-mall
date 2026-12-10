import React from 'react';
import { useEquipment } from '../context/EquipmentContext';
import EquipmentTable from '../components/EquipmentTable';

export default function EquiposPage() {
  const { equipos, dailyRevenue } = useEquipment();

  // Calcular métricas
  const pcLibres = equipos.filter(eq => eq.estado === 'Disponible').length;
  const pcOcupadas = equipos.filter(eq => eq.estado === 'Ocupado').length;
  const ocupacionPorcentaje = equipos.length ? ((pcOcupadas / equipos.length) * 100).toFixed(0) : '0';

  return (
    <>
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-lg mb-xl">
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Inventario y estado</p>
          <h1 className="text-2xl font-bold tracking-tight text-on-surface md:text-[28px]">Gestión de Equipos</h1>
          <p className="mt-1 text-[13px] text-on-surface-variant">Monitoreo en tiempo real de terminales y periféricos.</p>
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
          <div className="w-11 h-11 rounded-lg bg-[#e8f2df] flex items-center justify-center text-[#6b913f]">
            <span className="material-symbols-outlined" data-icon="check_circle">check_circle</span>
          </div>
        </div>
        <div className="bg-white p-xl rounded-xl border border-outline-variant flex items-center justify-between">
          <div>
            <p className="font-label-md text-label-md text-on-surface-variant">Ocupación</p>
            <h3 className="font-metrics-lg text-metrics-lg text-primary">{ocupacionPorcentaje}%</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#e3f0ed] flex items-center justify-center text-[#397a7b]">
            <span className="material-symbols-outlined" data-icon="group">group</span>
          </div>
        </div>
        <div className="bg-white p-xl rounded-xl border border-outline-variant flex items-center justify-between">
          <div>
            <p className="font-label-md text-label-md text-on-surface-variant">Ingresos hoy</p>
            <h3 className="font-metrics-lg text-metrics-lg text-primary">${dailyRevenue.toFixed(2)}</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#f7eddf] flex items-center justify-center text-[#b86a2d]">
            <span className="material-symbols-outlined" data-icon="payments">payments</span>
          </div>
        </div>
      </div>
    </>
  );
}
