import React, { useEffect, useState } from 'react';
import { useEquipment } from '../context/EquipmentContext';

export default function DashboardPage() {
  const {
    equipos,
    dailyRevenue,
    iniciarSesion,
    pausarSesion,
    reanudarSesion,
    terminarSesion,
    setMaintenanceLockState,
    calcularCosto,
  } = useEquipment();

  // Ticker local para forzar actualización de tiempo transcurrido por segundo
  const [now, setNow] = useState(Date.now());

  // Estado de los Modales
  const [modalIniciar, setModalIniciar] = useState({ abierto: false, eqId: '' });
  const [duracionMinutos, setDuracionMinutos] = useState('');
  const [avisoVencido, setAvisoVencido] = useState(null);
  const [avisosEmitidos, setAvisosEmitidos] = useState({});
  
  const [modalCobrar, setModalCobrar] = useState({
    abierto: false,
    eqId: '',
    cliente: '',
    segundos: 0,
    costo: '0.00'
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Formatear segundos en HH:MM:SS
  const formatTime = (totalSeconds) => {
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  // Helper para obtener los segundos activos de un equipo en tiempo real
  const obtenerSegundos = (eq) => {
    if (eq.estado !== 'Ocupado') return eq.tiempoAcumulado;
    if (!eq.tiempoInicio) return eq.tiempoAcumulado; // está pausado
    return eq.tiempoAcumulado + Math.floor((now - eq.tiempoInicio) / 1000);
  };

  useEffect(() => {
    const vencido = equipos.find((eq) => eq.estado === 'Ocupado' && eq.tiempoLimiteSegundos && obtenerSegundos(eq) >= eq.tiempoLimiteSegundos && !avisosEmitidos[eq.sesionId]);
    if (!vencido) return;
    setAvisosEmitidos((actuales) => ({ ...actuales, [vencido.sesionId]: true }));
    setAvisoVencido(`El tiempo de ${vencido.nombre} terminó. La sesión sigue activa.`);
    try {
      const audio = new AudioContext();
      const tono = audio.createOscillator();
      tono.connect(audio.destination);
      tono.frequency.value = 880;
      tono.start();
      tono.stop(audio.currentTime + 0.35);
      tono.onended = () => audio.close();
    } catch { /* El aviso visual permanece disponible. */ }
  }, [equipos, now, avisosEmitidos]);

  // Contadores dinámicos
  const equiposOcupados = equipos.filter(eq => eq.estado === 'Ocupado').length;
  const equiposDisponibles = equipos.filter((eq) => eq.estado === 'Disponible').length;
  const equiposMantenimiento = equipos.filter((eq) => eq.estado === 'Mantenimiento').length;
  const porcentajeOcupacion = equipos.length ? ((equiposOcupados / equipos.length) * 100).toFixed(0) : '0';

  // Manejar inicio de sesión
  const handleAbrirIniciar = (id) => {
    setDuracionMinutos('');
    setModalIniciar({ abierto: true, eqId: id });
  };

  const handleConfirmarIniciar = () => {
    iniciarSesion(modalIniciar.eqId, 'Invitado', duracionMinutos || null);
    setModalIniciar({ abierto: false, eqId: '' });
  };

  // Manejar término de sesión (abrir modal de cobro)
  const handleAbrirCobrar = (eq) => {
    const segundos = obtenerSegundos(eq);
    const costo = calcularCosto(segundos);
    setModalCobrar({
      abierto: true,
      eqId: eq.id,
      cliente: eq.cliente || 'Invitado',
      segundos,
      costo
    });
  };

  const handleConfirmarCobrar = () => {
    terminarSesion(modalCobrar.eqId, 'Invitado');
    setModalCobrar({ abierto: false, eqId: '', cliente: '', segundos: 0, costo: '0.00' });
  };

  return (
    <>
      <section className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Centro de operaciones</p>
          <h1 className="text-2xl font-bold tracking-tight text-on-surface md:text-[28px]">Resumen del día</h1>
          <p className="mt-1 text-[13px] text-on-surface-variant">Actividad y estado actual de tus estaciones.</p>
        </div>
        <p className="text-xs font-medium capitalize text-on-surface-variant">{new Date().toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl bg-[#173f42] p-5 text-white">
          <div className="mb-4 flex items-center justify-between"><p className="text-[12px] font-medium text-[#c0d7d0]">Ingresos de hoy</p><span className="material-symbols-outlined text-[#c5e987]" data-icon="payments">payments</span></div>
          <p className="text-[30px] font-semibold tracking-tight tabular-nums">${dailyRevenue.toFixed(2)}</p>
          <p className="mt-1 text-[11px] text-[#c0d7d0]">Total registrado en caja</p>
        </div>
        <div className="rounded-xl border border-outline-variant bg-white p-5">
          <div className="mb-4 flex items-center justify-between"><p className="text-[12px] font-medium text-on-surface-variant">Sesiones activas</p><span className="material-symbols-outlined text-primary" data-icon="groups">groups</span></div>
          <p className="text-[30px] font-semibold tracking-tight text-on-surface tabular-nums">{equiposOcupados.toString().padStart(2, '0')}</p>
          <p className="mt-1 text-[11px] text-on-surface-variant">{porcentajeOcupacion}% de ocupación</p>
        </div>
        <div className="rounded-xl border border-outline-variant bg-white p-5">
          <div className="mb-4 flex items-center justify-between"><p className="text-[12px] font-medium text-on-surface-variant">Estaciones disponibles</p><span className="material-symbols-outlined text-[#6b913f]" data-icon="desktop_windows">desktop_windows</span></div>
          <p className="text-[30px] font-semibold tracking-tight text-on-surface tabular-nums">{equiposDisponibles.toString().padStart(2, '0')}</p>
          <p className="mt-1 text-[11px] text-on-surface-variant">listas para iniciar sesión</p>
        </div>
        <div className="rounded-xl border border-outline-variant bg-white p-5">
          <div className="mb-4 flex items-center justify-between"><p className="text-[12px] font-medium text-on-surface-variant">En mantenimiento</p><span className="material-symbols-outlined text-[#b86a2d]" data-icon="build">build</span></div>
          <p className="text-[30px] font-semibold tracking-tight text-on-surface tabular-nums">{equiposMantenimiento.toString().padStart(2, '0')}</p>
          <p className="mt-1 text-[11px] text-on-surface-variant">de {equipos.length} estaciones registradas</p>
        </div>
      </section>

      {/* Machine Grid Section */}
      <div className="flex items-center justify-between mb-lg">
        <h2 className="font-headline-md text-headline-md text-primary">Gestión de Equipos</h2>
        <div className="flex gap-sm">
          <button className="flex items-center gap-xs px-md py-sm border border-outline-variant rounded-lg font-label-md text-label-md hover:bg-surface-container-high transition-colors">
            <span className="material-symbols-outlined text-sm" data-icon="filter_list">filter_list</span> Filtrar
          </button>
          <button className="flex items-center gap-xs px-md py-sm border border-outline-variant rounded-lg font-label-md text-label-md hover:bg-surface-container-high transition-colors">
            <span className="material-symbols-outlined text-sm" data-icon="refresh">refresh</span> Actualizar
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter">
        {equipos.map((eq) => {
          const segundos = obtenerSegundos(eq);
          const costo = calcularCosto(segundos);
          const restante = eq.tiempoLimiteSegundos ? Math.max(0, eq.tiempoLimiteSegundos - segundos) : null;

          // Renderizar tarjetas basadas en el estado
          if (eq.estado === 'Disponible') {
            return (
              <div key={eq.id} className="group flex min-h-[220px] flex-col justify-between rounded-xl border border-outline-variant border-t-[3px] border-t-[#72a99c] bg-white p-5 transition-colors hover:bg-[#fbfdfb]">
                <div>
                  <div className="flex justify-between items-start mb-md">
                    <div className="flex items-center gap-xs">
                      <h3 className="font-headline-md text-headline-md text-primary">{eq.nombre}</h3>
                      <div className={`w-2 h-2 rounded-full ${eq.conectado ? 'bg-emerald-500 animate-pulse' : 'bg-red-400'}`} title={eq.conectado ? "Agente En línea" : "Agente Desconectado"}></div>
                    </div>
                    <span className="rounded-full bg-[#e8f2df] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#58783b]">Disponible</span>
                  </div>
                  <p className="-mt-2 mb-2 truncate text-[11px] text-on-surface-variant" title={eq.nombreWindows || ''}>
                    {eq.nombreWindows || (eq.conectado ? 'Agente conectado, esperando inventario' : 'Sin inventario del agente')}{eq.usuarioWindows ? ` · ${eq.usuarioWindows}` : ''}
                  </p>
                  <div className="h-1 bg-surface-container-high rounded-full mb-lg"></div>
                  <div className="flex flex-col gap-sm">
                    <p className="font-label-md text-label-md text-on-surface-variant flex items-center gap-sm">
                      <span className="material-symbols-outlined text-md" data-icon="schedule">schedule</span> {eq.ultimaSesion}
                    </p>
                    <p className="font-label-md text-label-md text-on-surface-variant flex items-center gap-sm">
                      <span className="material-symbols-outlined text-md" data-icon="memory">memory</span> {eq.specs || 'Esperando datos del agente'}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => handleAbrirIniciar(eq.id)}
                  className="mt-xl w-full py-md border border-primary text-primary rounded-lg font-label-md text-label-md hover:bg-primary hover:text-on-primary transition-all"
                >
                  Iniciar Sesión
                </button>
                <div className="mt-sm flex gap-2">
                  <button
                    onClick={() => setMaintenanceLockState(eq.id, false)}
                    disabled={eq.estadoBloqueoMantenimiento === 'bloqueado'}
                    className="flex-1 rounded-lg border border-outline-variant py-2 text-[10px] font-semibold text-on-surface-variant hover:bg-surface-container-high disabled:opacity-45"
                  >
                    <span className="material-symbols-outlined mr-1 align-middle text-sm" data-icon="lock">lock</span>Bloquear
                  </button>
                  <button
                    onClick={() => setMaintenanceLockState(eq.id, true)}
                    disabled={eq.estadoBloqueoMantenimiento === 'desbloqueado'}
                    className="flex-1 rounded-lg bg-[#e5f4ef] py-2 text-[10px] font-semibold text-[#087f75] hover:bg-[#d4eee6] disabled:opacity-45"
                    title="Desbloquear para mantenimiento"
                  >
                    <span className="material-symbols-outlined mr-1 align-middle text-sm" data-icon="lock_open">lock_open</span>Desbloquear
                  </button>
                </div>
              </div>
            );
          }

          if (eq.estado === 'Ocupado') {
            const estaPausado = !eq.tiempoInicio;
            return (
              <div key={eq.id} className="group flex min-h-[220px] flex-col justify-between rounded-xl border border-outline-variant border-t-[3px] border-t-[#d69b48] bg-white p-5">
                <div>
                  <div className="flex justify-between items-start mb-md">
                    <div className="flex items-center gap-xs">
                      <h3 className="font-headline-md text-headline-md text-primary">{eq.nombre}</h3>
                      <div className={`w-2 h-2 rounded-full ${eq.conectado ? 'bg-emerald-500 animate-pulse' : 'bg-red-400'}`} title={eq.conectado ? "Agente En línea" : "Agente Desconectado"}></div>
                    </div>
                    <span className={`px-sm py-1 rounded-full font-label-sm text-label-sm ${estaPausado ? 'bg-[#fff0d8] text-[#8a5a15]' : 'bg-[#e3f0ed] text-[#21645f]'}`}>
                      {estaPausado ? 'Pausado' : 'En uso'}
                    </span>
                  </div>
                  <div className="mb-lg">
                    <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-xs">
                      Cliente: <span className="font-bold text-primary">{eq.cliente}</span>
                    </p>
                    <p className="font-metrics-lg text-metrics-lg text-primary tabular-nums">{formatTime(segundos)}</p>
                    {restante !== null && <p className={`font-label-sm font-semibold ${restante === 0 ? 'text-error' : 'text-primary'}`}>{restante === 0 ? 'Tiempo agotado' : `Restante: ${formatTime(restante)}`}</p>}
                  </div>
                </div>
                <div className="flex justify-between items-end mt-4">
                  <div>
                    <p className="font-label-sm text-label-sm text-on-surface-variant mb-xs">Costo Actual</p>
                    <p className="font-headline-md text-headline-md text-primary">${costo}</p>
                  </div>
                  <div className="flex gap-base">
                    {estaPausado ? (
                      <button 
                        onClick={() => reanudarSesion(eq.id)}
                        className="p-sm bg-[#6b913f] text-white rounded-lg hover:bg-[#58783b] transition-colors"
                        title="Reanudar"
                      >
                        <span className="material-symbols-outlined" data-icon="play_arrow">play_arrow</span>
                      </button>
                    ) : (
                      <button 
                        onClick={() => pausarSesion(eq.id)}
                        className="p-sm bg-surface-container-high rounded-lg hover:bg-surface-variant transition-colors"
                        title="Pausar"
                      >
                        <span className="material-symbols-outlined" data-icon="pause">pause</span>
                      </button>
                    )}
                    <button 
                      onClick={() => handleAbrirCobrar(eq)}
                      className="p-sm bg-primary text-on-primary rounded-lg hover:opacity-90 transition-opacity"
                      title="Detener y Cobrar"
                    >
                      <span className="material-symbols-outlined" data-icon="stop">stop</span>
                    </button>
                    <button
                      onClick={() => setMaintenanceLockState(eq.id, false)}
                      className="p-sm bg-surface-container-high rounded-lg text-primary hover:bg-surface-variant transition-colors"
                      title="Bloquear PC"
                      aria-label="Bloquear PC"
                      disabled={eq.estadoBloqueoMantenimiento === 'bloqueado'}
                    >
                      <span className="material-symbols-outlined" data-icon="lock">lock</span>
                    </button>
                    <button
                      onClick={() => setMaintenanceLockState(eq.id, true)}
                      className="p-sm bg-[#e5f4ef] rounded-lg text-[#087f75] hover:bg-[#d4eee6] transition-colors"
                      title="Desbloquear para mantenimiento"
                      aria-label="Desbloquear para mantenimiento"
                      disabled={eq.estadoBloqueoMantenimiento === 'desbloqueado'}
                    >
                      <span className="material-symbols-outlined" data-icon="lock_open">lock_open</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          if (eq.estado === 'Mantenimiento') {
            return (
              <div key={eq.id} className="group bg-[#f1f3f1] border border-outline-variant rounded-xl p-5 flex flex-col justify-between min-h-[220px]">
                <div>
                  <div className="flex justify-between items-start mb-md">
                    <div className="flex items-center gap-xs">
                      <h3 className="font-headline-md text-headline-md text-on-surface-variant">{eq.nombre}</h3>
                      <div className={`w-2 h-2 rounded-full ${eq.conectado ? 'bg-emerald-500 animate-pulse' : 'bg-red-400'}`} title={eq.conectado ? "Agente En línea" : "Agente Desconectado"}></div>
                    </div>
                    <span className="rounded-full bg-[#f8e8e5] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#a1483f]">Mantenimiento</span>
                  </div>
                  <div className="h-1 bg-outline-variant rounded-full mb-lg"></div>
                  <div className="flex flex-col gap-sm">
                    <p className="font-label-md text-label-md text-on-surface-variant flex items-center gap-sm italic">
                      <span className="material-symbols-outlined text-md" data-icon="report_problem">report_problem</span> Mantenimiento requerido
                    </p>
                  </div>
                </div>
                <div className="mt-xl flex gap-2">
                  <button onClick={() => setMaintenanceLockState(eq.id, false)} disabled={eq.estadoBloqueoMantenimiento === 'bloqueado'} className="flex-1 rounded-lg border border-outline py-md text-xs font-semibold text-on-surface-variant hover:bg-white disabled:opacity-45">Bloquear</button>
                  <button onClick={() => setMaintenanceLockState(eq.id, true)} disabled={eq.estadoBloqueoMantenimiento === 'desbloqueado'} className="flex-1 rounded-lg bg-[#e5f4ef] py-md text-xs font-semibold text-[#087f75] hover:bg-[#d4eee6] disabled:opacity-45">Desbloquear</button>
                </div>
              </div>
            );
          }

          return null;
        })}

        {/* Printer Station */}
        <div className="group flex min-h-[220px] flex-col justify-between rounded-xl border border-outline-variant border-t-[3px] border-t-[#72a99c] bg-white p-5 transition-colors hover:bg-[#fbfdfb]">
          <div>
            <div className="flex justify-between items-start mb-md">
              <h3 className="font-headline-md text-headline-md text-primary">Impresora</h3>
              <span className="rounded-full bg-[#e8f2df] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#58783b]">Lista</span>
            </div>
            <div className="flex items-center gap-lg mb-lg">
              <div className="w-16 h-16 bg-surface-container flex items-center justify-center rounded-lg">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant" data-icon="print">print</span>
              </div>
              <div>
                <p className="font-label-md text-label-md text-primary">Epson L3210</p>
                <p className="font-label-sm text-label-sm text-on-surface-variant">Tinta: 85% | Papel: OK</p>
              </div>
            </div>
          </div>
          <button className="w-full py-md border border-outline-variant text-on-surface-variant rounded-lg font-label-md text-label-md hover:bg-surface-container transition-all">
            Configuración
          </button>
        </div>
      </div>

      {/* Modal 1: Iniciar Sesión */}
      {avisoVencido && <div role="alert" className="fixed top-5 right-5 z-[60] max-w-sm rounded-xl bg-amber-100 border border-amber-300 p-lg text-amber-950 shadow-xl"><div className="flex items-start justify-between gap-md"><p>{avisoVencido}</p><button aria-label="Cerrar aviso" onClick={() => setAvisoVencido(null)} className="font-bold">×</button></div></div>}
      {modalIniciar.abierto && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-md">
          <div className="bg-white rounded-xl border border-outline-variant max-w-md w-full p-lg shadow-2xl animate-fade-in">
            <h3 className="font-headline-md text-headline-md text-primary mb-sm">Iniciar Sesión</h3>
            <p className="text-on-surface-variant font-body-md mb-md">
              Configura la duración de la sesión para <strong className="text-primary">{modalIniciar.eqId}</strong>.
            </p>
            <div className="space-y-md">
              <div className="space-y-sm">
                <label className="block text-label-sm text-on-surface-variant font-semibold">DURACIÓN (OPCIONAL)</label>
                <select value={duracionMinutos} onChange={(e) => setDuracionMinutos(e.target.value)} className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm text-body-md">
                  <option value="">Sin límite (cobro por tiempo)</option>
                  {[15, 30, 45, 60, 90, 120].map((minutos) => <option key={minutos} value={minutos}>{minutos} minutos</option>)}
                </select>
                <input type="number" min="1" step="1" value={duracionMinutos} onChange={(e) => setDuracionMinutos(e.target.value)} placeholder="O escribe minutos, por ejemplo 20" className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm text-body-md" />
              </div>
              <div className="p-md bg-surface-container-low rounded-lg space-y-xs">
                <p className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">Tarifas del Sistema:</p>
                <ul className="text-body-md text-on-surface-variant list-disc pl-md space-y-0.5">
                  <li>Primera fracción (15 min): $0.35</li>
                  <li>Media hora (30 min): $0.60</li>
                  <li>Tres cuartos (45 min): $0.95</li>
                  <li>Hora completa: $1.00</li>
                </ul>
              </div>
            </div>
            <div className="flex gap-md mt-lg justify-end">
              <button 
                onClick={() => setModalIniciar({ abierto: false, eqId: '' })}
                className="px-lg py-md border border-outline-variant rounded-lg font-label-md text-label-md hover:bg-surface-container-high transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={handleConfirmarIniciar}
                className="px-lg py-md bg-primary text-on-primary rounded-lg font-label-md text-label-md hover:opacity-90 transition-opacity"
              >
                Habilitar PC
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Terminar y Cobrar */}
      {modalCobrar.abierto && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-md">
          <div className="bg-white rounded-xl border border-outline-variant max-w-md w-full p-lg shadow-2xl animate-fade-in">
            <h3 className="font-headline-md text-headline-md text-primary mb-xs">Resumen de Cobro</h3>
            <p className="text-on-surface-variant font-body-md mb-md">
              Detalles finales del ticket de sesión.
            </p>
            <div className="border border-outline-variant rounded-lg overflow-hidden mb-lg divide-y divide-outline-variant">
              <div className="p-md flex justify-between bg-surface-container-low">
                <span className="font-label-sm text-on-surface-variant">ESTACIÓN</span>
                <span className="font-body-md font-bold text-primary">{modalCobrar.eqId}</span>
              </div>
              <div className="p-md flex justify-between">
                <span className="font-label-sm text-on-surface-variant">CLIENTE</span>
                <span className="font-body-md font-bold text-primary">{modalCobrar.cliente}</span>
              </div>
              <div className="p-md flex justify-between">
                <span className="font-label-sm text-on-surface-variant">TIEMPO TRANSCURRIDO</span>
                <span className="font-body-md font-bold text-primary">{formatTime(modalCobrar.segundos)}</span>
              </div>
              <div className="p-md flex justify-between bg-primary-container/10">
                <span className="font-label-sm text-primary font-bold">TOTAL A PAGAR</span>
                <span className="font-headline-md text-headline-md text-primary font-bold">${modalCobrar.costo}</span>
              </div>
            </div>
            <div className="flex gap-md justify-end">
              <button 
                onClick={() => setModalCobrar({ abierto: false, eqId: '', cliente: '', segundos: 0, costo: '0.00' })}
                className="px-lg py-md border border-outline-variant rounded-lg font-label-md text-label-md hover:bg-surface-container-high transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={handleConfirmarCobrar}
                className="px-lg py-md bg-primary text-on-primary rounded-lg font-label-md text-label-md hover:opacity-90 transition-opacity"
              >
                Confirmar Pago
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
