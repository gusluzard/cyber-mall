import React from 'react';
import { NavLink } from 'react-router-dom';

const links = [
  { to: '/dashboard', icon: 'space_dashboard', label: 'Resumen' },
  { to: '/equipos', icon: 'computer', label: 'Equipos' },
  { to: '/tarifas', icon: 'payments', label: 'Tarifas' },
  { to: '/impresion', icon: 'print', label: 'Impresión' },
  { to: '/reportes', icon: 'analytics', label: 'Reportes' },
];

export default function Sidebar() {
  return (
    <aside className="hidden md:flex h-full w-[250px] shrink-0 flex-col bg-[#173438] px-4 py-6 text-white">
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b7df72] text-[#173438]">
          <span className="material-symbols-outlined" data-icon="bolt">bolt</span>
        </div>
        <div>
          <h1 className="text-[17px] font-bold tracking-tight">CyberMall</h1>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a8bfba]">Control de operaciones</p>
        </div>
      </div>

      <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#849e99]">Administración</p>
      <nav className="flex-1 space-y-1">
        {links.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `group relative flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition-colors ${isActive ? 'bg-[#285153] text-white' : 'text-[#c1d0cc] hover:bg-[#214548] hover:text-white'}`}
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r bg-[#b7df72]" />}
                <span className={`material-symbols-outlined text-[20px] ${isActive ? 'text-[#c5e987]' : 'text-[#8da9a3]'}`} data-icon={icon}>{icon}</span>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mb-5 rounded-lg border border-[#315456] bg-[#1c3d40] p-3">
        <div className="mb-1 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#b7df72]" />
          <span className="text-[11px] font-semibold text-[#e1ece8]">Terminal de administración</span>
        </div>
        <p className="pl-4 text-[10px] text-[#9eb4af]">Gestión local del ciber</p>
      </div>

      <div className="flex items-center gap-3 border-t border-[#315456] px-2 pt-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d9e7df] text-xs font-bold text-[#173438]">AD</div>
        <div>
          <p className="text-[12px] font-semibold text-white">Administrador</p>
          <p className="text-[10px] uppercase tracking-wider text-[#9eb4af]">Supervisor</p>
        </div>
      </div>
    </aside>
  );
}
