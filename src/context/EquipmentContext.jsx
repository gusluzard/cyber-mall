import React, { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const EquipmentContext = createContext();

// Establish real-time WebSocket connection to the local backend
const socket = io('http://localhost:5000');

export const calcularCostoStatic = (segundos) => {
  if (segundos <= 0) return '0.00';
  const minutos = Math.ceil(segundos / 60);
  const horas = Math.floor(minutos / 60);
  const remMinutos = minutos % 60;
  
  let costoRem = 0;
  if (remMinutos > 0 && remMinutos <= 15) costoRem = 0.35;
  else if (remMinutos > 15 && remMinutos <= 30) costoRem = 0.60;
  else if (remMinutos > 30 && remMinutos <= 45) costoRem = 0.95;
  else if (remMinutos > 45) costoRem = 1.00;
  
  return (horas * 1.00 + costoRem).toFixed(2);
};

export function EquipmentProvider({ children }) {
  const [equipos, setEquipos] = useState([]);
  const [dailyRevenue, setDailyRevenue] = useState(0);
  const [historialSesiones, setHistorialSesiones] = useState([]);
  const [tarifasConfig, setTarifasConfig] = useState({
    costoPorMinuto: 0.02,
    costoMenos15Min: 0.35,
    costo30Min: 0.60,
    costo60Min: 1.00
  });

  // Load initial state and listen to updates from backend
  useEffect(() => {
    socket.emit('admin:getInitialState');

    socket.on('state:update', (data) => {
      if (data.equipos) setEquipos(data.equipos);
      if (data.dailyRevenue !== undefined) setDailyRevenue(data.dailyRevenue);
      if (data.historialSesiones) setHistorialSesiones(data.historialSesiones);
      if (data.tarifasConfig) setTarifasConfig(data.tarifasConfig);
    });

    return () => {
      socket.off('state:update');
    };
  }, []);

  const obtenerSegundosTranscurridos = (equipo) => {
    if (equipo.estado !== 'Ocupado') return equipo.tiempoAcumulado;
    if (!equipo.tiempoInicio) return equipo.tiempoAcumulado;
    return equipo.tiempoAcumulado + Math.floor((Date.now() - equipo.tiempoInicio) / 1000);
  };

  const calcularCosto = (segundos) => {
    if (segundos <= 0) return '0.00';
    const { costoPorMinuto, costoMenos15Min, costo30Min, costo60Min } = tarifasConfig;

    const minutos = Math.ceil(segundos / 60);
    const horas = Math.floor(minutos / 60);
    const remMinutos = minutos % 60;

    let costoRem = 0;
    if (remMinutos > 0) {
      if (remMinutos < 30) {
        costoRem = Math.max(costoMenos15Min, remMinutos * costoPorMinuto);
      } else if (remMinutos === 30) {
        costoRem = costo30Min;
      } else {
        costoRem = Math.max(costo30Min, remMinutos * costoPorMinuto);
      }
      costoRem = Math.min(costo60Min, costoRem);
    }

    return (horas * costo60Min + costoRem).toFixed(2);
  };

  const iniciarSesion = (id, cliente = 'Invitado', duracionMinutos = null) => {
    socket.emit('admin:iniciarSesion', { id, cliente, duracionMinutos });
  };

  const pausarSesion = (id) => {
    const eq = equipos.find(e => e.id === id);
    if (eq) {
      const segundos = obtenerSegundosTranscurridos(eq);
      socket.emit('admin:pausarSesion', { id, segundos });
    }
  };

  const reanudarSesion = (id) => {
    socket.emit('admin:reanudarSesion', { id });
  };

  const terminarSesion = (id, tipoCliente = 'Invitado') => {
    const eq = equipos.find(e => e.id === id);
    if (eq) {
      const segundos = obtenerSegundosTranscurridos(eq);
      const cobro = calcularCosto(segundos);
      
      const h = Math.floor(segundos / 3600);
      const m = Math.floor((segundos % 3600) / 60);
      const duracionStr = `${h}h ${m}m`;

      socket.emit('admin:terminarSesion', { id, cobro, duracionStr, tipoCliente });
      return { cobro, duracionSegundos: segundos };
    }
    return { cobro: '0.00', duracionSegundos: 0 };
  };

  const toggleMantenimiento = (id) => {
    socket.emit('admin:toggleMantenimiento', { id });
  };

  const setMaintenanceLockState = (id, unlock) => {
    socket.emit(unlock ? 'admin:maintenanceUnlock' : 'admin:maintenanceLock', { id });
  };

  const saveTarifasConfig = (newConfig) => {
    socket.emit('admin:saveTarifasConfig', newConfig);
  };

  return (
    <EquipmentContext.Provider value={{
      equipos,
      dailyRevenue,
      historialSesiones,
      iniciarSesion,
      pausarSesion,
      reanudarSesion,
      terminarSesion,
      toggleMantenimiento,
      setMaintenanceLockState,
      obtenerSegundosTranscurridos,
      tarifasConfig,
      saveTarifasConfig,
      calcularCosto
    }}>
      {children}
    </EquipmentContext.Provider>
  );
}

export function useEquipment() {
  const context = useContext(EquipmentContext);
  if (!context) {
    throw new Error('useEquipment debe ser usado dentro de un EquipmentProvider');
  }
  return context;
}
