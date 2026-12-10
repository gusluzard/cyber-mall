import React from 'react';

export default function TopBar() {
  return (
    <header className="flex min-h-[68px] items-center justify-between gap-4 border-b border-outline-variant bg-white px-5 md:px-8">
      <div className="flex flex-1 items-center gap-3">
        <span className="hidden text-[11px] font-bold uppercase tracking-[0.16em] text-on-surface-variant sm:inline">CYBERMALL</span>
        <span className="hidden h-4 w-px bg-outline-variant sm:block" />
        <label className="relative w-full max-w-[390px]">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[19px] text-on-surface-variant" data-icon="search">search</span>
          <input className="w-full rounded-lg border border-transparent bg-surface-container-low py-2.5 pl-10 pr-3 text-[13px] text-on-surface placeholder:text-on-surface-variant/75 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/10" placeholder="Buscar equipo o cliente…" type="search" />
        </label>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <span className="hidden items-center gap-2 rounded-full bg-[#edf5e5] px-3 py-1.5 text-[11px] font-semibold text-[#49692d] sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-[#78a847]" /> Panel local
        </span>
        <button aria-label="Notificaciones" className="relative rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary">
          <span className="material-symbols-outlined text-[21px]" data-icon="notifications">notifications</span>
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#d17b3f] ring-2 ring-white" />
        </button>
        <span className="h-7 w-px bg-outline-variant" />
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#d8eeea] text-[11px] font-bold text-primary">AD</div>
      </div>
    </header>
  );
}
