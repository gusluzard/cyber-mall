import React, { useEffect, useState } from 'react';
import { useEquipment, calcularCostoStatic } from '../context/EquipmentContext';

export default function EquipmentTable() {
  const {
    equipos,
    iniciarSesion,
    pausarSesion,
    reanudarSesion,
    terminarSesion,
    toggleMantenimiento,
  } = useEquipment();

  // Ticker local para actualizar segundos transcurridos
  const [now, setNow] = useState(Date.now());

  // Estados de Modales Locales
  const [modalIniciar, setModalIniciar] = useState({ abierto: false, eqId: '' });
  const [clienteNombre, setClienteNombre] = useState('');
  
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
    setClienteNombre('');
    setModalIniciar({ abierto: true, eqId: id });
  };

  const handleConfirmarIniciar = () => {
    iniciarSesion(modalIniciar.eqId, clienteNombre || 'Invitado');
    setModalIniciar({ abierto: false, eqId: '' });
  };

  const handleAbrirCobrar = (eq) => {
    const segundos = obtenerSegundos(eq);
    const costo = calcularCostoStatic(segundos);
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
              const costo = calcularCostoStatic(segundos);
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
                        <p className="font-headline-md text-headline-md text-[18px] text-primary">Estación {eq.nombre}</p>
                        <p className="font-label-sm text-label-sm text-on-surface-variant">{eq.tipo}</p>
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
                    <p className="font-body-md text-body-md text-on-surface-variant">{eq.specs}</p>
                  </td>

                  {/* Sesión Actual / Última */}
                  <td className="px-lg py-xl">
                    {eq.estado === 'Ocupado' ? (
                      <div>
                        <p className="font-body-md text-body-md font-semibold text-primary">
                          {formatTime(segundos)} <span className="text-on-surface-variant font-normal">(${costo})</span>
                        </p>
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
      {modalIniciar.abierto && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-md">
          <div className="bg-white rounded-xl border border-outline-variant max-w-md w-full p-lg shadow-2xl animate-fade-in">
            <h3 className="font-headline-md text-headline-md text-primary mb-sm">Iniciar Sesión</h3>
            <p className="text-on-surface-variant font-body-md mb-md">
              Asigna un cliente para la estación <strong className="text-primary">{modalIniciar.eqId}</strong> desde la lista.
            </p>
            <div className="space-y-md">
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-xs font-semibold">NOMBRE DEL CLIENTE</label>
                <input 
                  type="text" 
                  value={clienteNombre}
                  onChange={(e) => setClienteNombre(e.target.value)}
                  placeholder="Ej. Juan Pérez (Dejar en blanco para Invitado)"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm focus:outline-none focus:border-primary text-body-md"
                  autoFocus
                />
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
