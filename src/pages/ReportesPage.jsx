import React from 'react';
import { useEquipment } from '../context/EquipmentContext';

export default function ReportesPage() {
  const { dailyRevenue, historialSesiones } = useEquipment();

  // Calcular ingresos totales dinámicamente basándonos en la recaudación del día
  const ingresosMockBase = 12450.00;
  const recaudacionInicialMock = 425.50;
  const ingresosTotales = (ingresosMockBase + (dailyRevenue - recaudacionInicialMock)).toFixed(2);

  return (
    <>
      {/* Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-md mb-xl">
        <div className="flex items-center gap-sm">
          <div className="inline-flex rounded-lg border border-outline-variant bg-surface-container-lowest overflow-hidden">
            <button className="px-md py-sm font-label-md text-label-md bg-primary text-on-primary">Hoy</button>
            <button className="px-md py-sm font-label-md text-label-md text-on-surface-variant hover:bg-surface-container transition-colors">7 Días</button>
            <button className="px-md py-sm font-label-md text-label-md text-on-surface-variant hover:bg-surface-container transition-colors">Personalizado</button>
          </div>
          <button className="flex items-center gap-xs px-md py-sm rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low transition-colors">
            <span className="material-symbols-outlined text-[20px]" data-icon="calendar_today">calendar_today</span>
            <span className="font-label-md text-label-md">15 Abr - 22 Abr</span>
          </button>
        </div>
        <div className="flex items-center gap-sm">
          <button className="flex items-center gap-xs px-md py-sm rounded-lg border border-outline-variant font-label-md text-label-md hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined text-[20px]" data-icon="download">download</span>
            CSV
          </button>
          <button className="flex items-center gap-xs px-md py-sm rounded-lg border border-outline-variant font-label-md text-label-md hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined text-[20px]" data-icon="picture_as_pdf">picture_as_pdf</span>
            PDF
          </button>
        </div>
      </div>

      {/* High-Level Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg mb-xl">
        <div className="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl flex flex-col gap-xs hover:shadow-lg transition-shadow">
          <span className="font-label-md text-label-md text-on-surface-variant">Ingresos Totales</span>
          <div className="flex items-baseline gap-sm">
            <span className="font-metrics-lg text-metrics-lg">${parseFloat(ingresosTotales).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <span className="text-emerald-700 font-label-sm text-label-sm bg-emerald-50 px-xs py-1 rounded">+12%</span>
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl flex flex-col gap-xs hover:shadow-lg transition-shadow">
          <span className="font-label-md text-label-md text-on-surface-variant">Tiempo Promedio</span>
          <div className="flex items-baseline gap-sm">
            <span className="font-metrics-lg text-metrics-lg">1h 45m</span>
            <span className="text-on-surface-variant font-label-sm text-label-sm bg-surface-container px-xs py-1 rounded">Estable</span>
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl flex flex-col gap-xs hover:shadow-lg transition-shadow">
          <span className="font-label-md text-label-md text-on-surface-variant">Estación más Usada</span>
          <div className="flex items-baseline gap-sm">
            <span className="font-metrics-lg text-metrics-lg">PC-08</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">92% Uso</span>
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl flex flex-col gap-xs hover:shadow-lg transition-shadow">
          <span className="font-label-md text-label-md text-on-surface-variant">Volumen de Impresión</span>
          <div className="flex items-baseline gap-sm">
            <span className="font-metrics-lg text-metrics-lg">2,140</span>
            <span className="text-error font-label-sm text-label-sm bg-error-container px-xs py-1 rounded">-4%</span>
          </div>
        </div>
      </div>

      {/* Main Charts Grid (Bento Style) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg mb-xl">
        {/* Revenue Trends Chart */}
        <div className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant p-lg rounded-xl flex flex-col gap-xl relative overflow-hidden">
          <div className="flex justify-between items-center z-10">
            <div>
              <h3 className="font-headline-md text-headline-md text-primary">Tendencia de Ingresos</h3>
              <p className="font-label-md text-label-md text-on-surface-variant">Crecimiento semanal proyectado</p>
            </div>
            <div className="flex items-center gap-xs">
              <span className="w-3 h-3 rounded-full bg-primary"></span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">Ingresos Real</span>
            </div>
          </div>
          {/* Simulated Chart */}
          <div className="h-64 flex items-end justify-between gap-sm pt-md rounded-lg" style={{ background: 'linear-gradient(180deg, rgba(13, 28, 47, 0.05) 0%, rgba(13, 28, 47, 0) 100%)' }}>
            <div className="flex-1 bg-primary/10 hover:bg-primary transition-all rounded-t-sm" style={{ height: '40%' }}></div>
            <div className="flex-1 bg-primary/10 hover:bg-primary transition-all rounded-t-sm" style={{ height: '55%' }}></div>
            <div className="flex-1 bg-primary/10 hover:bg-primary transition-all rounded-t-sm" style={{ height: '45%' }}></div>
            <div className="flex-1 bg-primary/10 hover:bg-primary transition-all rounded-t-sm" style={{ height: '70%' }}></div>
            <div className="flex-1 bg-primary/10 hover:bg-primary transition-all rounded-t-sm" style={{ height: '85%' }}></div>
            <div className="flex-1 bg-primary/10 hover:bg-primary transition-all rounded-t-sm" style={{ height: '60%' }}></div>
            <div className="flex-1 bg-primary hover:bg-primary transition-all rounded-t-sm" style={{ height: '95%' }}></div>
          </div>
          <div className="flex justify-between px-xs">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Lun</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Mar</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Mié</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Jue</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Vie</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Sáb</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Dom</span>
          </div>
        </div>
        
        {/* Popular Hours Heatmap */}
        <div className="bg-surface-container-lowest border border-outline-variant p-lg rounded-xl flex flex-col gap-xl">
          <div>
            <h3 className="font-headline-md text-headline-md text-primary">Horas Populares</h3>
            <p className="font-label-md text-label-md text-on-surface-variant">Densidad de ocupación por hora</p>
          </div>
          <div className="flex flex-col gap-xs mt-auto">
            <div className="grid grid-cols-6 gap-xs">
              <div className="h-8 bg-primary/5 rounded hover:opacity-70 transition-opacity" title="08:00"></div>
              <div className="h-8 bg-primary/10 rounded hover:opacity-70 transition-opacity" title="09:00"></div>
              <div className="h-8 bg-primary/20 rounded hover:opacity-70 transition-opacity" title="10:00"></div>
              <div className="h-8 bg-primary/40 rounded hover:opacity-70 transition-opacity" title="11:00"></div>
              <div className="h-8 bg-primary/60 rounded hover:opacity-70 transition-opacity" title="12:00"></div>
              <div className="h-8 bg-primary/50 rounded hover:opacity-70 transition-opacity" title="13:00"></div>
              <div className="h-8 bg-primary/30 rounded hover:opacity-70 transition-opacity" title="14:00"></div>
              <div className="h-8 bg-primary/70 rounded hover:opacity-70 transition-opacity" title="15:00"></div>
              <div className="h-8 bg-primary/90 rounded hover:opacity-70 transition-opacity" title="16:00"></div>
              <div className="h-8 bg-primary/100 rounded hover:opacity-70 transition-opacity" title="17:00"></div>
              <div className="h-8 bg-primary/80 rounded hover:opacity-70 transition-opacity" title="18:00"></div>
              <div className="h-8 bg-primary/60 rounded hover:opacity-70 transition-opacity" title="19:00"></div>
              <div className="h-8 bg-primary/40 rounded hover:opacity-70 transition-opacity" title="20:00"></div>
              <div className="h-8 bg-primary/30 rounded hover:opacity-70 transition-opacity" title="21:00"></div>
              <div className="h-8 bg-primary/20 rounded hover:opacity-70 transition-opacity" title="22:00"></div>
              <div className="h-8 bg-primary/10 rounded hover:opacity-70 transition-opacity" title="23:00"></div>
              <div className="h-8 bg-primary/5 rounded hover:opacity-70 transition-opacity" title="00:00"></div>
              <div className="h-8 bg-primary/5 rounded hover:opacity-70 transition-opacity" title="01:00"></div>
            </div>
            <div className="flex justify-between mt-sm">
              <span className="font-label-sm text-label-sm text-on-surface-variant">08:00</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">22:00</span>
            </div>
          </div>
          <div className="mt-auto pt-md border-t border-outline-variant flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Menos activo</span>
            <div className="flex gap-1">
              <div className="w-3 h-3 bg-primary/10 rounded-sm"></div>
              <div className="w-3 h-3 bg-primary/40 rounded-sm"></div>
              <div className="w-3 h-3 bg-primary/70 rounded-sm"></div>
              <div className="w-3 h-3 bg-primary/100 rounded-sm"></div>
            </div>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Más activo</span>
          </div>
        </div>
      </div>

      {/* Session History Table */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden flex flex-col">
        <div className="p-lg border-b border-outline-variant flex justify-between items-center">
          <h3 className="font-headline-md text-headline-md text-primary">Historial de Sesiones</h3>
          <button className="text-primary font-label-md text-label-md hover:underline">Ver todo</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low">
                <th className="px-lg py-md font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Fecha</th>
                <th className="px-lg py-md font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Estación</th>
                <th className="px-lg py-md font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Duración</th>
                <th className="px-lg py-md font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Tipo de Cliente</th>
                <th className="px-lg py-md font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Total Pagado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {historialSesiones.map((ses, index) => (
                <tr key={index} className="hover:bg-surface-container-low transition-colors">
                  <td className="px-lg py-md font-label-md text-label-md">{ses.fecha}</td>
                  <td className="px-lg py-md font-label-md text-label-md font-bold">{ses.estacion}</td>
                  <td className="px-lg py-md font-label-md text-label-md">{ses.duracion}</td>
                  <td className="px-lg py-md">
                    <span className={`px-md py-1 rounded-full font-label-sm text-label-sm ${
                      ses.tipoCliente === 'Miembro' 
                        ? 'bg-secondary-container text-on-secondary-container' 
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}>
                      {ses.tipoCliente}
                    </span>
                  </td>
                  <td className="px-lg py-md font-label-md text-label-md font-bold">${parseFloat(ses.totalPagado).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
