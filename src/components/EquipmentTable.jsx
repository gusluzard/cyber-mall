import React, { useEffect, useState } from 'react';
import { useEquipment } from '../context/EquipmentContext';

export default function EquipmentTable() {
  const {
    equipos,
    iniciarSesion,
    pausarSesion,
    reanudarSesion,
    terminarSesion,
    toggleMantenimiento,
    setMaintenanceLockState,
    calcularCosto,
  } = useEquipment();

  // Ticker local para actualizar segundos transcurridos
  const [now, setNow] = useState(Date.now());

  // Estados de Modales Locales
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

  const formatTime = (totalSeconds) => {
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const obtenerSegundos = (eq) => {
    if (eq.estado !== 'Ocupado') return eq.tiempoAcumulado;
    if (!eq.tiempoInicio) return eq.tiempoAcumulado;
    return eq.tiempoAcumulado + Math.floor((now - eq.tiempoInicio) / 1000);
  };

  const handleAbrirIniciar = (id) => {
    setDuracionMinutos('');
    setModalIniciar({ abierto: true, eqId: id });
  };

  const handleConfirmarIniciar = () => {
    iniciarSesion(modalIniciar.eqId, 'Invitado', duracionMinutos || null);
    setModalIniciar({ abierto: false, eqId: '' });
  };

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
    <div className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm mb-lg">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-container-low border-b border-outline-variant">
            <tr>
              <th className="px-xl py-lg font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Equipo</th>
              <th className="px-lg py-lg font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Estado</th>
              <th className="px-lg py-lg font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Especificaciones</th>
              <th className="px-lg py-lg font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Sesión Actual / Última</th>
              <th className="px-xl py-lg font-label-md text-label-md text-on-surface-variant uppercase tracking-wider text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {equipos.map((eq) => {
              const segundos = obtenerSegundos(eq);
              const costo = calcularCosto(segundos);
              const restante = eq.tiempoLimiteSegundos ? Math.max(0, eq.tiempoLimiteSegundos - segundos) : null;
              const estaPausado = eq.estado === 'Ocupado' && !eq.tiempoInicio;

              return (
                <tr key={eq.id} className="hover:bg-surface transition-colors group">
                  {/* Equipo */}
                  <td className="px-xl py-xl">
                    <div className="flex items-center gap-md">
                      <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary" data-icon="desktop_windows">desktop_windows</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-xs">
                          <p className="font-headline-md text-headline-md text-[18px] text-primary">Estación {eq.nombre}</p>
                          <div className={`w-2 h-2 rounded-full ${eq.conectado ? 'bg-emerald-500 animate-pulse' : 'bg-red-400'}`} title={eq.conectado ? "En línea" : "Desconectado"}></div>
                        </div>
                        <p className="font-label-sm text-label-sm text-on-surface-variant">{eq.tipo}</p>
                        <p className="max-w-[220px] truncate text-[11px] text-on-surface-variant" title={eq.nombreWindows || ''}>
                          {eq.nombreWindows || (eq.conectado ? 'Agente conectado, esperando inventario' : 'Sin inventario del agente')}{eq.usuarioWindows ? ` · ${eq.usuarioWindows}` : ''}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Estado */}
                  <td className="px-lg py-xl">
                    {eq.estado === 'Disponible' && (
                      <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-emerald-100 text-emerald-700 font-label-sm text-label-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-700"></span>
                        Disponible
                      </span>
                    )}
                    {eq.estado === 'Ocupado' && (
                      <span className={`inline-flex items-center gap-xs px-md py-xs rounded-full font-label-sm text-label-sm ${estaPausado ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-700'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${estaPausado ? 'bg-amber-800' : 'bg-blue-700'}`}></span>
                        {estaPausado ? 'Pausado' : 'Ocupado'}
                      </span>
                    )}
                    {eq.estado === 'Mantenimiento' && (
                      <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-red-100 text-red-700 font-label-sm text-label-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-700"></span>
                        Mantenimiento
                      </span>
                    )}
                  </td>

                  {/* Especificaciones */}
                  <td className="px-lg py-xl">
                    <p className="font-body-md text-body-md text-on-surface-variant">{eq.specs || 'Esperando datos del agente'}</p>
                  </td>

                  {/* Sesión Actual / Última */}
                  <td className="px-lg py-xl">
                    {eq.estado === 'Ocupado' ? (
                      <div>
                        <p className="font-body-md text-body-md font-semibold text-primary">
                          {formatTime(segundos)} <span className="text-on-surface-variant font-normal">(${costo})</span>
                        </p>
                        {restante !== null && <p className={`text-xs font-semibold ${restante === 0 ? 'text-red-600' : 'text-indigo-700'}`}>{restante === 0 ? 'Tiempo agotado' : `Restante: ${formatTime(restante)}`}</p>}
                        <p className="text-[11px] text-on-surface-variant">Cliente: {eq.cliente}</p>
                      </div>
                    ) : (
                      <p className="font-body-md text-body-md text-on-surface-variant">{eq.ultimaSesion}</p>
                    )}
                  </td>

                  {/* Acciones */}
                  <td className="px-xl py-xl">
                    <div className="flex items-center justify-end gap-md">
                      {/* Switch Habilitar/Deshabilitar */}
                      <div className="flex items-center mr-lg">
                        <label className="relative inline-flex items-center cursor-pointer" title={eq.estado === 'Mantenimiento' ? 'Habilitar equipo' : 'Poner en mantenimiento'}>
                          <input 
                            type="checkbox"
                            checked={eq.estado !== 'Mantenimiento'}
                            onChange={() => toggleMantenimiento(eq.id)}
                            disabled={eq.estado === 'Ocupado'}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary peer-disabled:opacity-50"></div>
                        </label>
                      </div>

                      <button
                        onClick={() => setMaintenanceLockState(eq.id, false)}
                        disabled={eq.estadoBloqueoMantenimiento === 'bloqueado'}
                        className="rounded-lg border border-outline-variant p-sm text-primary hover:bg-surface-container-high disabled:opacity-40"
                        title="Bloquear PC"
                        aria-label="Bloquear PC"
                      >
                        <span className="material-symbols-outlined" data-icon="lock">lock</span>
                      </button>
                      <button
                        onClick={() => setMaintenanceLockState(eq.id, true)}
                        disabled={eq.estadoBloqueoMantenimiento === 'desbloqueado'}
                        className="rounded-lg border border-outline-variant p-sm text-[#087f75] hover:bg-surface-container-high disabled:opacity-40"
                        title="Desbloquear para mantenimiento"
                        aria-label="Desbloquear para mantenimiento"
                      >
                        <span className="material-symbols-outlined" data-icon="lock_open">lock_open</span>
                      </button>

                      {/* Botón de control de sesión */}
                      {eq.estado === 'Disponible' && (
                        <button 
                          onClick={() => handleAbrirIniciar(eq.id)}
                          className="bg-primary text-on-primary px-lg py-sm rounded-lg font-bold text-label-md hover:opacity-90 active:scale-95 transition-all"
                        >
                          Iniciar Sesión
                        </button>
                      )}

                      {eq.estado === 'Ocupado' && (
                        <div className="flex gap-xs">
                          {estaPausado ? (
                            <button 
                              onClick={() => reanudarSesion(eq.id)}
                              className="px-md py-sm bg-emerald-500 text-white rounded-lg font-bold text-label-md hover:bg-emerald-600 transition-colors"
                            >
                              Reanudar
                            </button>
                          ) : (
                            <button 
                              onClick={() => pausarSesion(eq.id)}
                              className="px-md py-sm bg-surface-container-high text-primary rounded-lg font-bold text-label-md hover:bg-surface-variant transition-colors"
                            >
                              Pausar
                            </button>
                          )}
                          <button 
                            onClick={() => handleAbrirCobrar(eq)}
                            className="bg-error text-on-error px-lg py-sm rounded-lg font-bold text-label-md hover:opacity-90 active:scale-95 transition-all"
                          >
                            Terminar
                          </button>
                        </div>
                      )}

                      {eq.estado === 'Mantenimiento' && (
                        <button className="bg-surface-container-highest text-on-surface-variant px-lg py-sm rounded-lg font-bold text-label-md cursor-not-allowed" disabled>
                          No Disponible
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal 1: Iniciar Sesión (Local) */}
      {avisoVencido && <div role="alert" className="fixed top-5 right-5 z-[60] max-w-sm rounded-xl bg-amber-100 border border-amber-300 p-lg text-amber-950 shadow-xl"><div className="flex items-start justify-between gap-md"><p>{avisoVencido}</p><button aria-label="Cerrar aviso" onClick={() => setAvisoVencido(null)} className="font-bold">×</button></div></div>}
      {modalIniciar.abierto && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-md">
          <div className="bg-white rounded-xl border border-outline-variant max-w-md w-full p-lg shadow-2xl animate-fade-in">
            <h3 className="font-headline-md text-headline-md text-primary mb-sm">Iniciar Sesión</h3>
            <p className="text-on-surface-variant font-body-md mb-md">
              Configura la duración de la sesión para <strong className="text-primary">{modalIniciar.eqId}</strong> desde la lista.
            </p>
            <div className="space-y-md">
            </div>
            <div className="mt-md">
              <label className="block text-label-sm text-on-surface-variant mb-xs font-semibold">DURACIÓN (OPCIONAL)</label>
              <select value={duracionMinutos} onChange={(e) => setDuracionMinutos(e.target.value)} className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm text-body-md">
                <option value="">Sin límite (cobro por tiempo)</option>
                {[15, 30, 45, 60, 90, 120].map((minutos) => <option key={minutos} value={minutos}>{minutos} minutos</option>)}
              </select>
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

      {/* Modal 2: Terminar y Cobrar (Local) */}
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
    </div>
  );
}
