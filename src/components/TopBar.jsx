import React from 'react';

export default function TopBar() {
  return (
    <header className="flex justify-between items-center w-full px-gutter py-md bg-surface-container-lowest border-b border-outline-variant">
      <div className="flex items-center gap-lg flex-1">
        <div className="relative max-w-md w-full">
          <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant" data-icon="search">search</span>
          <input className="w-full pl-xl pr-md py-sm bg-surface-container-low border-none rounded-full font-body-md text-body-md focus:ring-2 focus:ring-primary" placeholder="Buscar equipo o cliente..." type="text"/>
        </div>
      </div>
      <div className="flex items-center gap-md">
        <button className="p-sm rounded-full hover:bg-surface-container-high transition-colors relative">
          <span className="material-symbols-outlined" data-icon="notifications">notifications</span>
          <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-surface-container-lowest"></span>
        </button>
        <button className="p-sm rounded-full hover:bg-surface-container-high transition-colors">
          <span className="material-symbols-outlined" data-icon="settings">settings</span>
        </button>
        <div className="h-8 w-[1px] bg-outline-variant mx-xs"></div>
        <div className="flex items-center gap-sm cursor-pointer p-xs hover:bg-surface-container rounded-full transition-all">
          <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary" data-icon="account_circle" style={{ fontVariationSettings: "'FILL' 1" }}>account_circle</span>
          </div>
        </div>
      </div>
    </header>
  );
}
