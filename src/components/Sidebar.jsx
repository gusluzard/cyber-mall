import React from 'react';
import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col h-full py-xl px-lg gap-md bg-surface border-r border-outline-variant w-64 shrink-0">
      <div className="mb-xl px-sm">
        <h1 className="font-headline-md text-headline-md font-bold text-primary">CyberMall</h1>
        <p className="font-label-md text-label-md text-on-surface-variant opacity-70">Admin Terminal</p>
      </div>
      <nav className="flex-1 space-y-base">
        <NavLink 
          to="/dashboard"
          className={({ isActive }) => `flex items-center gap-md px-md py-sm rounded-lg font-medium transition-all group ${isActive ? 'text-primary font-bold bg-surface-container-high border-r-4 border-primary' : 'text-on-secondary-container hover:text-primary hover:bg-surface-container'}`}
        >
          <span className="material-symbols-outlined" data-icon="dashboard">dashboard</span>
          <span className="font-label-md text-label-md">Dashboard</span>
        </NavLink>
        <NavLink 
          to="/equipos"
          className={({ isActive }) => `flex items-center gap-md px-md py-sm rounded-lg font-medium transition-all ${isActive ? 'text-primary font-bold bg-surface-container-high border-r-4 border-primary' : 'text-on-secondary-container hover:text-primary hover:bg-surface-container'}`}
        >
          <span className="material-symbols-outlined" data-icon="computer">computer</span>
          <span className="font-label-md text-label-md">Equipos</span>
        </NavLink>
        <NavLink 
          to="/tarifas"
          className={({ isActive }) => `flex items-center gap-md px-md py-sm rounded-lg font-medium transition-all ${isActive ? 'text-primary font-bold bg-surface-container-high border-r-4 border-primary' : 'text-on-secondary-container hover:text-primary hover:bg-surface-container'}`}
        >
          <span className="material-symbols-outlined" data-icon="payments">payments</span>
          <span className="font-label-md text-label-md">Tarifas</span>
        </NavLink>
        <NavLink 
          to="/impresion"
          className={({ isActive }) => `flex items-center gap-md px-md py-sm rounded-lg font-medium transition-all ${isActive ? 'text-primary font-bold bg-surface-container-high border-r-4 border-primary' : 'text-on-secondary-container hover:text-primary hover:bg-surface-container'}`}
        >
          <span className="material-symbols-outlined" data-icon="print">print</span>
          <span className="font-label-md text-label-md">Impresión</span>
        </NavLink>
        <NavLink 
          to="/reportes"
          className={({ isActive }) => `flex items-center gap-md px-md py-sm rounded-lg font-medium transition-all ${isActive ? 'text-primary font-bold bg-surface-container-high border-r-4 border-primary' : 'text-on-secondary-container hover:text-primary hover:bg-surface-container'}`}
        >
          <span className="material-symbols-outlined" data-icon="analytics">analytics</span>
          <span className="font-label-md text-label-md">Reportes</span>
        </NavLink>
      </nav>
      <div className="mt-auto flex flex-col gap-md pt-lg border-t border-outline-variant">
        <button className="w-full bg-primary text-on-primary py-md rounded-lg font-label-md text-label-md active:scale-[0.99] transition-transform duration-200">
            Nueva Sesión
        </button>
        <div className="flex items-center gap-md px-sm">
          <img alt="Admin Avatar" className="w-10 h-10 rounded-full border border-outline-variant object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDH9PBk48WCLNZYwPVWnCzMjyukobod114KTZ7HbuslCjyv5nlGwxFpO9w9zEvWe8Hk_9icff6FKEDC1EprW1C4mzd-BZY2KqYpkjbcCp9cOaXa4t1Cj9WEjq2J_6vrsexP1kMmSiCWYO2Ev--KupXfQt6GfQ-tRFOSsmlL_xJDoX_q4s9Ve-NyEgsVdFf7hnTMeHePCoTJUUCurLUojaEBaWEj6u5xe2zDXptHJyJAAIJ_R0DpQrPL6NRP8lHIWXj979IPSgY9eNM"/>
          <div>
            <p className="font-label-md text-label-md font-bold text-primary">Admin</p>
            <p className="text-[10px] uppercase text-on-surface-variant tracking-wider">Superuser</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
