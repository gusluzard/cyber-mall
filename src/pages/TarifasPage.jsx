import React, { useState, useEffect } from 'react';
import { useEquipment } from '../context/EquipmentContext';
import RateModal from '../components/RateModal';

export default function TarifasPage() {
  const { tarifasConfig, saveTarifasConfig } = useEquipment();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formConfig, setFormConfig] = useState(tarifasConfig);
  const [successMessage, setSuccessMessage] = useState('');

  // Keep local state in sync if context config changes elsewhere
  useEffect(() => {
    if (tarifasConfig) {
      setFormConfig(tarifasConfig);
    }
  }, [tarifasConfig]);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const handleSaveConfig = (e) => {
    e.preventDefault();
    saveTarifasConfig(formConfig);
    setSuccessMessage('¡Reglas de tarifas actualizadas con éxito!');
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  return (
    <>
      <div className="mb-xl flex flex-col md:flex-row md:items-end justify-between gap-md">
        <div>
          <h2 className="font-headline-lg text-headline-lg font-semibold text-primary">Configuración de Tarifas</h2>
          <p className="font-body-md text-on-surface-variant">Gestione y personalice las estructuras de precios, costos de impresión y descuentos desde este panel.</p>
        </div>
        <div className="flex gap-sm">
          <button className="px-lg py-sm border border-outline text-on-surface font-label-md rounded-lg hover:bg-surface-container transition-all">Exportar CSV</button>
          <button className="px-lg py-sm bg-primary text-on-primary font-label-md rounded-lg hover:bg-opacity-90 active:scale-98 transition-all flex items-center gap-xs" onClick={openModal}>
            <span className="material-symbols-outlined text-[18px]" data-icon="add">add</span>
            Nueva Tarifa
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="mb-lg p-md bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-sm shadow-sm animate-fade-in">
          <span className="material-symbols-outlined text-emerald-600" data-icon="check_circle">check_circle</span>
          <span className="font-label-md">{successMessage}</span>
        </div>
      )}

      {/* Rates Grid (Bento Style) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
        {/* Left column (Rates and Customizer) */}
        <div className="lg:col-span-8 flex flex-col gap-lg">
          {/* Hourly Rates Card */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="px-xl py-lg border-b border-outline-variant flex justify-between items-center bg-white">
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined text-primary" data-icon="schedule">schedule</span>
                <h3 className="font-headline-md text-headline-md font-semibold">Tarifas Activas por Hora</h3>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant">
                    <th className="px-xl py-md font-label-md text-on-surface-variant">TIPO DE SESIÓN</th>
                    <th className="px-xl py-md font-label-md text-on-surface-variant">DURACIÓN</th>
                    <th className="px-xl py-md font-label-md text-on-surface-variant">COSTO ACTUAL</th>
                    <th className="px-xl py-md font-label-md text-on-surface-variant text-right">TIPO DE COBRO</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="zebra-row group">
                    <td className="px-xl py-md font-body-md font-medium text-primary">Menos de 15 Minutos</td>
                    <td className="px-xl py-md font-body-md text-on-surface-variant">&lt; 15 min</td>
                    <td className="px-xl py-md font-metrics-lg text-metrics-lg">${parseFloat(tarifasConfig?.costoMenos15Min || 0).toFixed(2)}</td>
                    <td className="px-xl py-md text-right">
                      <span className="text-[11px] bg-surface-container-high text-on-surface-variant px-sm py-1 rounded font-semibold">Tarifa Plana Mínima</span>
                    </td>
                  </tr>
                  <tr className="zebra-row group">
                    <td className="px-xl py-md font-body-md font-medium text-primary">Fracción por Minuto</td>
                    <td className="px-xl py-md font-body-md text-on-surface-variant">Por minuto (15-29, 31-59 min)</td>
                    <td className="px-xl py-md font-metrics-lg text-metrics-lg">${parseFloat(tarifasConfig?.costoPorMinuto || 0).toFixed(2)} / min</td>
                    <td className="px-xl py-md text-right">
                      <span className="text-[11px] bg-blue-50 text-blue-700 px-sm py-1 rounded font-semibold">Costo Variable</span>
                    </td>
                  </tr>
                  <tr className="zebra-row group">
                    <td className="px-xl py-md font-body-md font-medium text-primary">Media Hora fija</td>
                    <td className="px-xl py-md font-body-md text-on-surface-variant">Exacto a los 30 min</td>
                    <td className="px-xl py-md font-metrics-lg text-metrics-lg">${parseFloat(tarifasConfig?.costo30Min || 0).toFixed(2)}</td>
                    <td className="px-xl py-md text-right">
                      <span className="text-[11px] bg-surface-container-high text-on-surface-variant px-sm py-1 rounded font-semibold">Tarifa Plana</span>
                    </td>
                  </tr>
                  <tr className="zebra-row group">
                    <td className="px-xl py-md font-body-md font-medium text-primary">Estándar (Hora completa)</td>
                    <td className="px-xl py-md font-body-md text-on-surface-variant">Por cada 60 min</td>
                    <td className="px-xl py-md font-metrics-lg text-metrics-lg">${parseFloat(tarifasConfig?.costo60Min || 0).toFixed(2)}</td>
                    <td className="px-xl py-md text-right">
                      <span className="text-[11px] bg-surface-container-high text-on-surface-variant px-sm py-1 rounded font-semibold">Base de Ciclo</span>
                    </td>
                  </tr>
                  <tr className="zebra-row group">
                    <td className="px-xl py-md font-body-md font-medium text-primary">Pase Diario</td>
                    <td className="px-xl py-md font-body-md text-on-surface-variant">Ilimitado</td>
                    <td className="px-xl py-md font-metrics-lg text-metrics-lg">$8.00</td>
                    <td className="px-xl py-md text-right">
                      <span className="text-[11px] bg-surface-container-high text-on-surface-variant px-sm py-1 rounded font-semibold">Tarifa Promocional</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Rate Customizer Card */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-sm mb-lg border-b border-outline-variant pb-md">
              <span className="material-symbols-outlined text-primary text-2xl" data-icon="tune">tune</span>
              <div>
                <h3 className="font-headline-md text-headline-md font-semibold text-primary">Reglas de Cobro Personalizadas</h3>
                <p className="text-label-sm text-on-surface-variant">Modifique cómo el sistema calcula los costos de sesión automáticamente.</p>
              </div>
            </div>
            
            <form onSubmit={handleSaveConfig} className="space-y-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
                <div className="space-y-xs">
                  <label className="block text-label-sm text-on-surface-variant font-bold uppercase tracking-wider text-[11px]">
                    Costo por Minuto ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant font-medium">$</span>
                    <input
                      type="number"
                      step="0.001"
                      min="0"
                      value={formConfig?.costoPorMinuto ?? 0.02}
                      onChange={(e) => setFormConfig({ ...formConfig, costoPorMinuto: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-lg pr-md py-sm focus:outline-none focus:border-primary font-body-md text-primary"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-on-surface-variant">Cobro variable por minuto (Ej: $0.02 por min).</p>
                </div>

                <div className="space-y-xs">
                  <label className="block text-label-sm text-on-surface-variant font-bold uppercase tracking-wider text-[11px]">
                    Menos de 15 Minutos ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant font-medium">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formConfig?.costoMenos15Min ?? 0.35}
                      onChange={(e) => setFormConfig({ ...formConfig, costoMenos15Min: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-lg pr-md py-sm focus:outline-none focus:border-primary font-body-md text-primary"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-on-surface-variant">Tarifa fija mínima si se consume menos de 15 minutos.</p>
                </div>

                <div className="space-y-xs">
                  <label className="block text-label-sm text-on-surface-variant font-bold uppercase tracking-wider text-[11px]">
                    Al llegar a los 30 Minutos ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant font-medium">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formConfig?.costo30Min ?? 0.60}
                      onChange={(e) => setFormConfig({ ...formConfig, costo30Min: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-lg pr-md py-sm focus:outline-none focus:border-primary font-body-md text-primary"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-on-surface-variant">Tarifa fija si la sesión llega exactamente a los 30 minutos.</p>
                </div>

                <div className="space-y-xs">
                  <label className="block text-label-sm text-on-surface-variant font-bold uppercase tracking-wider text-[11px]">
                    Al llegar a la Hora (60 min) ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant font-medium">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formConfig?.costo60Min ?? 1.00}
                      onChange={(e) => setFormConfig({ ...formConfig, costo60Min: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-surface-container-low border border-outline-variant rounded-lg pl-lg pr-md py-sm focus:outline-none focus:border-primary font-body-md text-primary"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-on-surface-variant">Tarifa fija aplicada cada vez que se cumple una hora.</p>
                </div>
              </div>

              <div className="flex justify-end gap-md pt-lg border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setFormConfig(tarifasConfig)}
                  className="px-lg py-md border border-outline-variant rounded-lg font-label-md text-label-md hover:bg-surface-container-high transition-colors text-on-surface"
                >
                  Restablecer valores
                </button>
                <button
                  type="submit"
                  className="px-xl py-md bg-primary text-on-primary rounded-lg font-label-md text-label-md hover:opacity-90 transition-opacity flex items-center gap-xs font-bold"
                >
                  <span className="material-symbols-outlined text-[18px]" data-icon="save">save</span>
                  Guardar Configuración
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Right column (Printing and Insights) */}
        <div className="lg:col-span-4 flex flex-col gap-lg">
          {/* Printing Rates Card */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden p-xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-sm mb-xl">
              <span className="material-symbols-outlined text-primary" data-icon="print">print</span>
              <h3 className="font-headline-md text-headline-md font-semibold">Impresión</h3>
            </div>
            <div className="space-y-lg">
              <div className="flex justify-between items-center p-md bg-background rounded-lg border border-outline-variant">
                <div>
                  <p className="font-label-md text-on-surface-variant uppercase tracking-wider text-[11px] font-bold">Blanco y Negro</p>
                  <p className="font-metrics-lg text-metrics-lg text-primary">$0.10 <span className="text-label-md font-normal text-on-surface-variant">/pag</span></p>
                </div>
                <button className="p-sm hover:bg-surface-container-high rounded-lg text-on-surface"><span className="material-symbols-outlined" data-icon="edit">edit</span></button>
              </div>
              <div className="flex justify-between items-center p-md bg-background rounded-lg border border-outline-variant">
                <div>
                  <p className="font-label-md text-on-surface-variant uppercase tracking-wider text-[11px] font-bold">Color Full</p>
                  <p className="font-metrics-lg text-metrics-lg text-primary">$0.50 <span className="text-label-md font-normal text-on-surface-variant">/pag</span></p>
                </div>
                <button className="p-sm hover:bg-surface-container-high rounded-lg text-on-surface"><span className="material-symbols-outlined" data-icon="edit">edit</span></button>
              </div>
            </div>
          </section>

          {/* Quick Summary Info */}
          <div className="bg-primary text-on-primary rounded-xl p-xl shadow-lg relative overflow-hidden">
            <div className="relative z-10">
              <h4 className="font-label-md text-label-md opacity-80 mb-xs">Resumen de Rentabilidad</h4>
              <p className="font-headline-md text-headline-md mb-md">Balance Óptimo</p>
              <p className="font-body-md opacity-90 leading-relaxed text-[13px]">Las tarifas actuales mantienen un margen competitivo. El promedio de uso de terminales se sitúa en 1.75 horas por sesión.</p>
            </div>
            <div className="absolute -right-4 -bottom-4 opacity-10">
              <span className="material-symbols-outlined text-[120px]" data-icon="insights">insights</span>
            </div>
          </div>
        </div>

        {/* Special Discounts Card */}
        <section className="lg:col-span-12 bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm">
          <div className="px-xl py-lg border-b border-outline-variant flex justify-between items-center">
            <div className="flex items-center gap-sm">
              <span className="material-symbols-outlined text-primary" data-icon="loyalty">loyalty</span>
              <h3 className="font-headline-md text-headline-md font-semibold">Descuentos Especiales & Membresías</h3>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-outline-variant">
            <div className="p-xl hover:bg-surface-container transition-colors group">
              <div className="flex justify-between items-start mb-md">
                <span className="px-sm py-xs bg-emerald-100 text-emerald-700 rounded-full font-label-sm text-label-sm">Activo</span>
                <button className="material-symbols-outlined text-on-surface-variant group-hover:text-primary" data-icon="edit">edit</button>
              </div>
              <h4 className="font-headline-md text-headline-md mb-xs font-semibold text-primary">Miembro VIP</h4>
              <p className="font-body-md text-on-surface-variant mb-lg">20% de descuento en todas las sesiones de PCs gaming.</p>
              <div className="flex items-baseline gap-xs">
                <span className="font-metrics-lg text-metrics-lg text-primary">-$0.20</span>
                <span className="font-label-md text-on-surface-variant">por hora estándar</span>
              </div>
            </div>
            <div className="p-xl hover:bg-surface-container transition-colors group">
              <div className="flex justify-between items-start mb-md">
                <span className="px-sm py-xs bg-emerald-100 text-emerald-700 rounded-full font-label-sm text-label-sm">Activo</span>
                <button className="material-symbols-outlined text-on-surface-variant group-hover:text-primary" data-icon="edit">edit</button>
              </div>
              <h4 className="font-headline-md text-headline-md mb-xs font-semibold text-primary">Estudiante</h4>
              <p className="font-body-md text-on-surface-variant mb-lg">15% de descuento validando carné estudiantil vigente.</p>
              <div className="flex items-baseline gap-xs">
                <span className="font-metrics-lg text-metrics-lg text-primary">-$0.15</span>
                <span className="font-label-md text-on-surface-variant">por hora estándar</span>
              </div>
            </div>
            <div className="p-xl hover:bg-surface-container transition-colors group">
              <div className="flex justify-between items-start mb-md">
                <span className="px-sm py-xs bg-surface-container-high text-on-surface-variant rounded-full font-label-sm text-label-sm">Inactivo</span>
                <button className="material-symbols-outlined text-on-surface-variant group-hover:text-primary" data-icon="edit">edit</button>
              </div>
              <h4 className="font-headline-md text-headline-md mb-xs font-semibold text-primary">Nocturno</h4>
              <p className="font-body-md text-on-surface-variant mb-lg">Tarifa plana reducida para sesiones que inicien después de las 10:00 PM.</p>
              <div className="flex items-baseline gap-xs">
                <span className="font-metrics-lg text-metrics-lg text-primary">$5.00</span>
                <span className="font-label-md text-on-surface-variant">pase nocturno completo</span>
              </div>
            </div>
          </div>
        </section>
      </div>
      <RateModal isOpen={isModalOpen} onClose={closeModal} />
    </>
  );
}
