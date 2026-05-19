import React from 'react';

export default function ImpresionPage() {
  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-md mb-xl">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-primary">Gestión de Impresión</h2>
          <p className="text-on-surface-variant font-body-md">Monitoreo de cola de trabajos y estado de hardware en tiempo real.</p>
        </div>
        <div className="flex gap-md">
          <div className="flex items-center gap-sm bg-surface-container px-md py-sm rounded-lg border border-outline-variant">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-label-md text-label-md">Impresora Principal: En línea</span>
          </div>
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Active Queue Section (Col 1-8) */}
        <section className="lg:col-span-8 space-y-md">
          <div className="flex items-center justify-between mb-sm">
            <h3 className="font-headline-md text-headline-md">Cola de Impresión</h3>
            <span className="bg-primary text-on-primary px-sm py-xs rounded text-label-sm">3 TRABAJOS</span>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low">
                  <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant">Documento</th>
                  <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant">Origen</th>
                  <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant">Páginas</th>
                  <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant">Estado</th>
                  <th className="px-lg py-md font-label-md text-label-md text-on-surface-variant">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                <tr className="hover:bg-surface-container-low transition-colors">
                  <td className="px-lg py-md">
                    <div className="flex items-center gap-md">
                      <span className="material-symbols-outlined text-primary" data-icon="description">description</span>
                      <span className="font-body-md font-medium">Tesis_Final_V2.pdf</span>
                    </div>
                  </td>
                  <td className="px-lg py-md font-label-md">PC-04 (Juan P.)</td>
                  <td className="px-lg py-md font-metrics-lg text-label-md">45</td>
                  <td className="px-lg py-md">
                    <span className="px-sm py-xs bg-emerald-100 text-emerald-700 rounded-full font-label-sm text-[10px] uppercase">Imprimiendo</span>
                  </td>
                  <td className="px-lg py-md">
                    <button className="p-xs hover:text-error transition-colors"><span className="material-symbols-outlined" data-icon="cancel">cancel</span></button>
                  </td>
                </tr>
                <tr className="hover:bg-surface-container-low transition-colors">
                  <td className="px-lg py-md">
                    <div className="flex items-center gap-md">
                      <span className="material-symbols-outlined text-primary" data-icon="image">image</span>
                      <span className="font-body-md font-medium">Foto_Vacaciones.jpg</span>
                    </div>
                  </td>
                  <td className="px-lg py-md font-label-md">PC-12 (Maria G.)</td>
                  <td className="px-lg py-md font-metrics-lg text-label-md">1</td>
                  <td className="px-lg py-md">
                    <span className="px-sm py-xs bg-secondary-container text-on-secondary-container rounded-full font-label-sm text-[10px] uppercase">En espera</span>
                  </td>
                  <td className="px-lg py-md">
                    <button className="p-xs hover:text-error transition-colors"><span className="material-symbols-outlined" data-icon="cancel">cancel</span></button>
                  </td>
                </tr>
                <tr className="hover:bg-surface-container-low transition-colors">
                  <td className="px-lg py-md">
                    <div className="flex items-center gap-md">
                      <span className="material-symbols-outlined text-primary" data-icon="article">article</span>
                      <span className="font-body-md font-medium">Formulario_Inscripcion.docx</span>
                    </div>
                  </td>
                  <td className="px-lg py-md font-label-md">PC-01 (Admin)</td>
                  <td className="px-lg py-md font-metrics-lg text-label-md">2</td>
                  <td className="px-lg py-md">
                    <span className="px-sm py-xs bg-secondary-container text-on-secondary-container rounded-full font-label-sm text-[10px] uppercase">En espera</span>
                  </td>
                  <td className="px-lg py-md">
                    <button className="p-xs hover:text-error transition-colors"><span className="material-symbols-outlined" data-icon="cancel">cancel</span></button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Hardware Status Section (Col 9-12) */}
        <section className="lg:col-span-4 space-y-md">
          <h3 className="font-headline-md text-headline-md">Estado del Hardware</h3>
          {/* Printer Hardware Card */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg space-y-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-md">
                <span className="material-symbols-outlined text-primary text-3xl" data-icon="print">print</span>
                <div>
                  <p className="font-label-md font-bold">HP LaserJet Pro</p>
                  <p className="text-label-sm text-on-surface-variant">ID: PRN-001</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-emerald-500" data-icon="check_circle">check_circle</span>
            </div>
            
            {/* Ink Levels */}
            <div className="space-y-md">
              <p className="font-label-md text-on-surface-variant uppercase">Niveles de Tóner</p>
              
              <div className="space-y-sm">
                <div className="flex justify-between text-label-sm">
                  <span>Negro</span>
                  <span>82%</span>
                </div>
                <div className="w-full bg-surface-container h-2 rounded-full overflow-hidden">
                  <div className="bg-primary h-full" style={{ width: '82%' }}></div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-md">
                <div className="space-y-xs">
                  <div className="w-full bg-cyan-100 h-1 rounded-full overflow-hidden">
                    <div className="bg-cyan-500 h-full" style={{ width: '45%' }}></div>
                  </div>
                  <p className="text-[10px] text-center text-on-surface-variant uppercase">C</p>
                </div>
                <div className="space-y-xs">
                  <div className="w-full bg-pink-100 h-1 rounded-full overflow-hidden">
                    <div className="bg-pink-500 h-full" style={{ width: '60%' }}></div>
                  </div>
                  <p className="text-[10px] text-center text-on-surface-variant uppercase">M</p>
                </div>
                <div className="space-y-xs">
                  <div className="w-full bg-yellow-100 h-1 rounded-full overflow-hidden">
                    <div className="bg-yellow-500 h-full" style={{ width: '30%' }}></div>
                  </div>
                  <p className="text-[10px] text-center text-on-surface-variant uppercase">Y</p>
                </div>
              </div>
            </div>
            
            {/* Paper Status */}
            <div className="p-md bg-surface-container-low rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined text-on-surface-variant" data-icon="description">description</span>
                <span className="font-label-md">Bandeja 1 (A4)</span>
              </div>
              <span className="font-label-md font-bold">~150 hojas</span>
            </div>
          </div>
        </section>

        {/* Print History Section (Col 1-12 Full Width) */}
        <section className="lg:col-span-12 space-y-md">
          <h3 className="font-headline-md text-headline-md">Historial Reciente</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-md">
            
            {/* Job History Item 1 */}
            <div className="bg-surface-container-lowest border border-outline-variant p-md rounded-xl hover:shadow-lg transition-all hover:-translate-y-0.5">
              <div className="flex justify-between items-start mb-md">
                <div className="bg-surface-container p-sm rounded-lg">
                  <span className="material-symbols-outlined text-on-surface-variant" data-icon="history">history</span>
                </div>
                <span className="font-metrics-lg text-label-md font-bold">$1.50</span>
              </div>
              <p className="font-label-md font-bold truncate">Curriculum_Vitae.pdf</p>
              <p className="text-label-sm text-on-surface-variant">PC-02 • 3 pág. • B/N</p>
              <div className="mt-md pt-md border-t border-outline-variant flex justify-between text-[11px] text-on-surface-variant uppercase">
                <span>14:25 PM</span>
                <span className="text-emerald-600 font-bold">Completado</span>
              </div>
            </div>

            {/* Job History Item 2 */}
            <div className="bg-surface-container-lowest border border-outline-variant p-md rounded-xl hover:shadow-lg transition-all hover:-translate-y-0.5">
              <div className="flex justify-between items-start mb-md">
                <div className="bg-surface-container p-sm rounded-lg">
                  <span className="material-symbols-outlined text-on-surface-variant" data-icon="history">history</span>
                </div>
                <span className="font-metrics-lg text-label-md font-bold">$0.50</span>
              </div>
              <p className="font-label-md font-bold truncate">Ticket_Bus.png</p>
              <p className="text-label-sm text-on-surface-variant">PC-08 • 1 pág. • B/N</p>
              <div className="mt-md pt-md border-t border-outline-variant flex justify-between text-[11px] text-on-surface-variant uppercase">
                <span>14:10 PM</span>
                <span className="text-emerald-600 font-bold">Completado</span>
              </div>
            </div>

            {/* Job History Item 3 */}
            <div className="bg-surface-container-lowest border border-outline-variant p-md rounded-xl hover:shadow-lg transition-all hover:-translate-y-0.5">
              <div className="flex justify-between items-start mb-md">
                <div className="bg-surface-container p-sm rounded-lg">
                  <span className="material-symbols-outlined text-on-surface-variant" data-icon="history">history</span>
                </div>
                <span className="font-metrics-lg text-label-md font-bold">$5.25</span>
              </div>
              <p className="font-label-md font-bold truncate">Libro_Colorear.pdf</p>
              <p className="text-label-sm text-on-surface-variant">PC-15 • 15 pág. • Color</p>
              <div className="mt-md pt-md border-t border-outline-variant flex justify-between text-[11px] text-on-surface-variant uppercase">
                <span>13:55 PM</span>
                <span className="text-emerald-600 font-bold">Completado</span>
              </div>
            </div>

            {/* Job History Item 4 */}
            <div className="bg-surface-container-lowest border border-outline-variant p-md rounded-xl hover:shadow-lg transition-all hover:-translate-y-0.5">
              <div className="flex justify-between items-start mb-md">
                <div className="bg-surface-container p-sm rounded-lg">
                  <span className="material-symbols-outlined text-on-surface-variant" data-icon="history">history</span>
                </div>
                <span className="font-metrics-lg text-label-md font-bold">$0.00</span>
              </div>
              <p className="font-label-md font-bold truncate">Prueba_Sistema.doc</p>
              <p className="text-label-sm text-on-surface-variant">PC-01 • 1 pág. • B/N</p>
              <div className="mt-md pt-md border-t border-outline-variant flex justify-between text-[11px] text-on-surface-variant uppercase">
                <span>13:30 PM</span>
                <span className="text-error font-bold">Cancelado</span>
              </div>
            </div>

          </div>
        </section>
      </div>

      {/* Floating Action Button (FAB) - For print context (Mobile) */}
      <button className="fixed bottom-xl right-xl w-14 h-14 bg-primary text-on-primary rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all md:hidden z-50">
        <span className="material-symbols-outlined" data-icon="add">add</span>
      </button>
    </>
  );
}
