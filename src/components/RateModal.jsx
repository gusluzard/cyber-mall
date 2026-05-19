import React from 'react';

export default function RateModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-md transition-all duration-300">
      <div className="absolute inset-0 bg-primary/40 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden transform transition-transform duration-300">
        <div className="p-xl border-b border-outline-variant flex justify-between items-center">
          <h3 className="font-headline-md text-headline-md">Configurar Tarifa</h3>
          <button className="p-sm hover:bg-surface-container-high rounded-full" onClick={onClose}>
            <span className="material-symbols-outlined" data-icon="close">close</span>
          </button>
        </div>
        <form className="p-xl space-y-lg" onSubmit={(e) => { e.preventDefault(); onClose(); }}>
          <div className="space-y-xs">
            <label className="font-label-md text-on-surface-variant">Nombre de la Tarifa</label>
            <input className="w-full px-md py-sm rounded-lg border border-outline-variant font-body-md focus:border-primary" type="text" defaultValue="Estándar (Hora)"/>
          </div>
          <div className="grid grid-cols-2 gap-md">
            <div className="space-y-xs">
              <label className="font-label-md text-on-surface-variant">Duración (min)</label>
              <input className="w-full px-md py-sm rounded-lg border border-outline-variant font-body-md focus:border-primary" type="number" defaultValue="60"/>
            </div>
            <div className="space-y-xs">
              <label className="font-label-md text-on-surface-variant">Precio ($)</label>
              <input className="w-full px-md py-sm rounded-lg border border-outline-variant font-body-md focus:border-primary" type="text" defaultValue="1.00"/>
            </div>
          </div>
          <div className="flex items-center gap-sm pt-md">
            <input className="rounded border-outline-variant text-primary focus:ring-0" id="tax" type="checkbox"/>
            <label className="font-label-md text-on-surface-variant" htmlFor="tax">Incluir impuestos automáticos</label>
          </div>
          <div className="flex gap-md pt-xl">
            <button className="flex-1 px-lg py-md border border-outline rounded-lg font-label-md text-label-md hover:bg-surface-container transition-all" onClick={onClose} type="button">Cancelar</button>
            <button className="flex-1 px-lg py-md bg-primary text-on-primary rounded-lg font-label-md text-label-md hover:bg-opacity-90 active:scale-98 transition-all" type="submit">Guardar Cambios</button>
          </div>
        </form>
      </div>
    </div>
  );
}
