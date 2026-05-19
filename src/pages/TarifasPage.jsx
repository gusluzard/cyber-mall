import React, { useState } from 'react';
import RateModal from '../components/RateModal';

export default function TarifasPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  return (
    <>
      <div className="mb-xl flex flex-col md:flex-row md:items-end justify-between gap-md">
        <div>
          <h2 className="font-headline-lg text-headline-lg font-semibold text-primary">Configuración de Tarifas</h2>
          <p className="font-body-md text-on-surface-variant">Manage your global pricing structures, printing costs, and exclusive member discounts from this central terminal.</p>
        </div>
        <div className="flex gap-sm">
          <button className="px-lg py-sm border border-outline text-on-surface font-label-md rounded-lg hover:bg-surface-container transition-all">Exportar CSV</button>
          <button className="px-lg py-sm bg-primary text-on-primary font-label-md rounded-lg hover:bg-opacity-90 active:scale-98 transition-all flex items-center gap-xs" onClick={openModal}>
            <span className="material-symbols-outlined text-[18px]" data-icon="add">add</span>
            Nueva Tarifa
          </button>
        </div>
      </div>

      {/* Rates Grid (Bento Style) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg">
        {/* Hourly Rates Card */}
        <section className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
          <div className="px-xl py-lg border-b border-outline-variant flex justify-between items-center bg-white">
            <div className="flex items-center gap-sm">
              <span className="material-symbols-outlined text-primary" data-icon="schedule">schedule</span>
              <h3 className="font-headline-md text-headline-md">Tarifas por Hora</h3>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th className="px-xl py-md font-label-md text-on-surface-variant">TIPO DE SESIÓN</th>
                  <th className="px-xl py-md font-label-md text-on-surface-variant">DURACIÓN</th>
                  <th className="px-xl py-md font-label-md text-on-surface-variant">COSTO</th>
                  <th className="px-xl py-md font-label-md text-on-surface-variant text-right">ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                <tr className="zebra-row group">
                  <td className="px-xl py-md font-body-md">Estándar (Hora)</td>
                  <td className="px-xl py-md font-body-md text-on-surface-variant">60 min</td>
                  <td className="px-xl py-md font-metrics-lg text-metrics-lg">$1.00</td>
                  <td className="px-xl py-md text-right">
                    <button className="p-sm hover:bg-surface-container-high rounded-full transition-colors opacity-0 group-hover:opacity-100" onClick={openModal}>
                      <span className="material-symbols-outlined" data-icon="edit">edit</span>
                    </button>
                  </td>
                </tr>
                <tr className="zebra-row group">
                  <td className="px-xl py-md font-body-md">Media Hora</td>
                  <td className="px-xl py-md font-body-md text-on-surface-variant">30 min</td>
                  <td className="px-xl py-md font-metrics-lg text-metrics-lg">$0.60</td>
                  <td className="px-xl py-md text-right">
                    <button className="p-sm hover:bg-surface-container-high rounded-full transition-colors opacity-0 group-hover:opacity-100" onClick={openModal}>
                      <span className="material-symbols-outlined" data-icon="edit">edit</span>
                    </button>
                  </td>
                </tr>
                <tr className="zebra-row group">
                  <td className="px-xl py-md font-body-md">Pase Diario</td>
                  <td className="px-xl py-md font-body-md text-on-surface-variant">Ilimitado</td>
                  <td className="px-xl py-md font-metrics-lg text-metrics-lg">$8.00</td>
                  <td className="px-xl py-md text-right">
                    <button className="p-sm hover:bg-surface-container-high rounded-full transition-colors opacity-0 group-hover:opacity-100" onClick={openModal}>
                      <span className="material-symbols-outlined" data-icon="edit">edit</span>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Printing Rates Card */}
        <section className="lg:col-span-4 flex flex-col gap-lg">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden p-xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-sm mb-xl">
              <span className="material-symbols-outlined text-primary" data-icon="print">print</span>
              <h3 className="font-headline-md text-headline-md">Impresión</h3>
            </div>
            <div className="space-y-lg">
              <div className="flex justify-between items-center p-md bg-background rounded-lg border border-outline-variant">
                <div>
                  <p className="font-label-md text-on-surface-variant uppercase tracking-wider">Blanco y Negro</p>
                  <p className="font-metrics-lg text-metrics-lg">$0.10 <span className="text-label-md font-normal text-on-surface-variant">/pag</span></p>
                </div>
                <button className="p-sm hover:bg-surface-container-high rounded-lg"><span className="material-symbols-outlined" data-icon="edit">edit</span></button>
              </div>
              <div className="flex justify-between items-center p-md bg-background rounded-lg border border-outline-variant">
                <div>
                  <p className="font-label-md text-on-surface-variant uppercase tracking-wider">Color Full</p>
                  <p className="font-metrics-lg text-metrics-lg">$0.50 <span className="text-label-md font-normal text-on-surface-variant">/pag</span></p>
                </div>
                <button className="p-sm hover:bg-surface-container-high rounded-lg"><span className="material-symbols-outlined" data-icon="edit">edit</span></button>
              </div>
            </div>
          </div>

          {/* Quick Summary Info */}
          <div className="bg-primary text-on-primary rounded-xl p-xl shadow-lg relative overflow-hidden">
            <div className="relative z-10">
              <h4 className="font-label-md text-label-md opacity-80 mb-xs">Revenue Insight</h4>
              <p className="font-headline-md text-headline-md mb-md">Optimal Balance</p>
              <p className="font-body-md opacity-90 leading-relaxed">Current rates are 12% above local market average. Member retention is stable.</p>
            </div>
            <div className="absolute -right-4 -bottom-4 opacity-10">
              <span className="material-symbols-outlined text-[120px]" data-icon="insights">insights</span>
            </div>
          </div>
        </section>

        {/* Special Discounts Card */}
        <section className="lg:col-span-12 bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm">
          <div className="px-xl py-lg border-b border-outline-variant flex justify-between items-center">
            <div className="flex items-center gap-sm">
              <span className="material-symbols-outlined text-primary" data-icon="loyalty">loyalty</span>
              <h3 className="font-headline-md text-headline-md">Descuentos Especiales & Membresías</h3>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-outline-variant">
            <div className="p-xl hover:bg-surface-container transition-colors group">
              <div className="flex justify-between items-start mb-md">
                <span className="px-sm py-xs bg-emerald-100 text-emerald-700 rounded-full font-label-sm text-label-sm">Active</span>
                <button className="material-symbols-outlined text-on-surface-variant group-hover:text-primary" data-icon="edit">edit</button>
              </div>
              <h4 className="font-headline-md text-headline-md mb-xs">Miembro VIP</h4>
              <p className="font-body-md text-on-surface-variant mb-lg">20% discount on all sessions. Free 1st hour weekly.</p>
              <div className="flex items-baseline gap-xs">
                <span className="font-metrics-lg text-metrics-lg">-$0.20</span>
                <span className="font-label-md text-on-surface-variant">per standard hour</span>
              </div>
            </div>
            <div className="p-xl hover:bg-surface-container transition-colors group">
              <div className="flex justify-between items-start mb-md">
                <span className="px-sm py-xs bg-emerald-100 text-emerald-700 rounded-full font-label-sm text-label-sm">Active</span>
                <button className="material-symbols-outlined text-on-surface-variant group-hover:text-primary" data-icon="edit">edit</button>
              </div>
              <h4 className="font-headline-md text-headline-md mb-xs">Estudiante</h4>
              <p className="font-body-md text-on-surface-variant mb-lg">15% discount with valid ID validation.</p>
              <div className="flex items-baseline gap-xs">
                <span className="font-metrics-lg text-metrics-lg">-$0.15</span>
                <span className="font-label-md text-on-surface-variant">per standard hour</span>
              </div>
            </div>
            <div className="p-xl hover:bg-surface-container transition-colors group">
              <div className="flex justify-between items-start mb-md">
                <span className="px-sm py-xs bg-surface-container-high text-on-surface-variant rounded-full font-label-sm text-label-sm">Disabled</span>
                <button className="material-symbols-outlined text-on-surface-variant group-hover:text-primary" data-icon="edit">edit</button>
              </div>
              <h4 className="font-headline-md text-headline-md mb-xs">Nocturno</h4>
              <p className="font-body-md text-on-surface-variant mb-lg">Flat rate for sessions after 10:00 PM.</p>
              <div className="flex items-baseline gap-xs">
                <span className="font-metrics-lg text-metrics-lg">$5.00</span>
                <span className="font-label-md text-on-surface-variant">all-night pass</span>
              </div>
            </div>
          </div>
        </section>
      </div>
      <RateModal isOpen={isModalOpen} onClose={closeModal} />
    </>
  );
}
