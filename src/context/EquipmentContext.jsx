import React, { createContext, useContext, useState, useEffect } from 'react';

const EquipmentContext = createContext();

const DEFAULT_EQUIPOS = [
  {
    id: 'PC-01',
    nombre: 'PC-01',
    estado: 'Disponible', // 'Disponible', 'Ocupado', 'Mantenimiento'
    tipo: 'ZONA GAMING',
    specs: 'Ryzen 7 / RTX 3060',
    ultimaSesion: 'Hace 15 min',
    tiempoInicio: null, // timestamp de inicio/reanudación
    tiempoAcumulado: 0, // segundos acumulados previos
    cliente: '',
  },
  {
    id: 'PC-02',
    nombre: 'PC-02',
    estado: 'Disponible',
    tipo: 'ZONA GAMING',
    specs: 'Ryzen 7 / RTX 3060',
    ultimaSesion: 'Hace 1 hora',
    tiempoInicio: null,
    tiempoAcumulado: 0,
    cliente: '',
  },
  {
    id: 'PC-03',
    nombre: 'PC-03',
    estado: 'Ocupado',
    tipo: 'TRABAJO',
    specs: 'Ryzen 5 / 8GB RAM / Office',
    ultimaSesion: 'Hace 2 horas',
    tiempoInicio: Date.now() - (45 * 60 + 12) * 1000, // Hace 45 min y 12 seg
    tiempoAcumulado: 0,
    cliente: 'Juan P.',
  },
  {
    id: 'PC-04',
    nombre: 'PC-04',
    estado: 'Ocupado',
    tipo: 'TRABAJO',
    specs: 'Ryzen 5 / 8GB RAM / Office',
    ultimaSesion: 'Hace 30 min',
    tiempoInicio: Date.now() - (80 * 60 + 5) * 1000, // Hace 1h 20 min y 5 seg
    tiempoAcumulado: 0,
    cliente: 'Maria G.',
  },
  {
    id: 'PC-05',
    nombre: 'PC-05',
    estado: 'Mantenimiento',
    tipo: 'ZONA GAMING',
    specs: 'RTX 3070 / 32GB RAM / 240Hz',
    ultimaSesion: 'Hace 1 día',
    tiempoInicio: null,
    tiempoAcumulado: 0,
    cliente: '',
  }
];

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
  const [equipos, setEquipos] = useState(() => {
    const saved = localStorage.getItem('cybermall_equipos');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error al parsear equipos", e);
      }
    }
    return DEFAULT_EQUIPOS;
  });

  const [dailyRevenue, setDailyRevenue] = useState(() => {
    const saved = localStorage.getItem('cybermall_daily_revenue');
    return saved ? parseFloat(saved) : 425.50; // valor inicial de mock
  });

  const [historialSesiones, setHistorialSesiones] = useState(() => {
    const saved = localStorage.getItem('cybermall_historial_sesiones');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [
      { fecha: '22 Abr, 14:30', estacion: 'PC-08', duracion: '2h 15m', tipoCliente: 'Miembro', totalPagado: '12.50' },
      { fecha: '22 Abr, 13:15', estacion: 'PC-12', duracion: '0h 45m', tipoCliente: 'Invitado', totalPagado: '5.00' },
      { fecha: '22 Abr, 12:40', estacion: 'PC-01', duracion: '3h 00m', tipoCliente: 'Miembro', totalPagado: '18.00' },
      { fecha: '22 Abr, 11:20', estacion: 'PC-05', duracion: '1h 10m', tipoCliente: 'Invitado', totalPagado: '8.50' },
    ];
  });

  // Guardar en localStorage cada vez que cambien los estados
  useEffect(() => {
    localStorage.setItem('cybermall_equipos', JSON.stringify(equipos));
  }, [equipos]);

  useEffect(() => {
    localStorage.setItem('cybermall_daily_revenue', dailyRevenue.toString());
  }, [dailyRevenue]);

  useEffect(() => {
    localStorage.setItem('cybermall_historial_sesiones', JSON.stringify(historialSesiones));
  }, [historialSesiones]);

  // Actualizar segundos transcurridos en tiempo real para las sesiones activas
  // NOTA: Para evitar re-renderizados pesados o problemas de stale closure,
  // sólo mantenemos los timestamps estables y calculamos el tiempo relativo en los componentes
  // a través de un callback o tick. Sin embargo, para tener un estado centralizado cómodo,
  // incrementamos un contador visual del estado si es necesario, o dejamos que los componentes
  // calculen los segundos transcurridos basándose en Date.now() y tiempoInicio.
  // Vamos a proveer una función helper para obtener los segundos activos de un equipo:
  const obtenerSegundosTranscurridos = (equipo) => {
    if (equipo.estado !== 'Ocupado') return equipo.tiempoAcumulado;
    if (!equipo.tiempoInicio) return equipo.tiempoAcumulado;
    return equipo.tiempoAcumulado + Math.floor((Date.now() - equipo.tiempoInicio) / 1000);
  };

  const iniciarSesion = (id, cliente = 'Invitado') => {
    setEquipos(prev => prev.map(eq => {
      if (eq.id === id) {
        return {
          ...eq,
          estado: 'Ocupado',
          tiempoInicio: Date.now(),
          tiempoAcumulado: 0,
          cliente: cliente || 'Invitado'
        };
      }
      return eq;
    }));
  };

  const pausarSesion = (id) => {
    setEquipos(prev => prev.map(eq => {
      if (eq.id === id && eq.estado === 'Ocupado') {
        const segs = obtenerSegundosTranscurridos(eq);
        return {
          ...eq,
          tiempoInicio: null,
          tiempoAcumulado: segs
        };
      }
      return eq;
    }));
  };

  const reanudarSesion = (id) => {
    setEquipos(prev => prev.map(eq => {
      if (eq.id === id && eq.estado === 'Ocupado') {
        return {
          ...eq,
          tiempoInicio: Date.now()
        };
      }
      return eq;
    }));
  };

  const terminarSesion = (id, tipoCliente = 'Invitado') => {
    let cobro = '0.00';
    let duracionSegundos = 0;
    
    setEquipos(prev => prev.map(eq => {
      if (eq.id === id) {
        duracionSegundos = obtenerSegundosTranscurridos(eq);
        cobro = calcularCostoStatic(duracionSegundos);
        
        // Agregar al historial de sesiones
        const ahora = new Date();
        const opciones = { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' };
        const fechaStr = ahora.toLocaleDateString('es-ES', opciones).replace('.', '');
        
        const h = Math.floor(duracionSegundos / 3600);
        const m = Math.floor((duracionSegundos % 3600) / 60);
        const duracionStr = `${h}h ${m}m`;

        setHistorialSesiones(prevHist => [
          {
            fecha: fechaStr,
            estacion: eq.nombre,
            duracion: duracionStr,
            tipoCliente: tipoCliente,
            totalPagado: cobro
          },
          ...prevHist
        ]);

        // Sumar al daily revenue
        setDailyRevenue(prevRev => prevRev + parseFloat(cobro));

        return {
          ...eq,
          estado: 'Disponible',
          tiempoInicio: null,
          tiempoAcumulado: 0,
          cliente: '',
          ultimaSesion: 'Hace un momento'
        };
      }
      return eq;
    }));

    return { cobro, duracionSegundos };
  };

  const toggleMantenimiento = (id, forzarMantenimiento) => {
    setEquipos(prev => prev.map(eq => {
      if (eq.id === id) {
        const nuevoEstado = forzarMantenimiento !== undefined
          ? (forzarMantenimiento ? 'Mantenimiento' : 'Disponible')
          : (eq.estado === 'Mantenimiento' ? 'Disponible' : 'Mantenimiento');
        
        return {
          ...eq,
          estado: nuevoEstado,
          tiempoInicio: null,
          tiempoAcumulado: 0,
          cliente: ''
        };
      }
      return eq;
    }));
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
      obtenerSegundosTranscurridos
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
