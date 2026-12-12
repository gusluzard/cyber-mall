import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_PATH = join(__dirname, 'db.json');
const DB_TEMPLATE_PATH = join(__dirname, 'db.example.json');

const app = express();
app.use(cors());
app.use(express.json());

// Ruta raíz: panel de estado visual en el navegador
app.get('/', (req, res) => {
  const db = readDB();
  const equiposConectados = db.equipos.filter(eq => eq.conectado).length;
  const equiposOcupados = db.equipos.filter(eq => eq.estado === 'Ocupado').length;
  const equiposDisponibles = db.equipos.filter(eq => eq.estado === 'Disponible').length;
  const clientesSocket = connectedClients ? connectedClients.size : 0;

  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>CyberFlow – Servidor Local</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; min-height: 100vh; padding: 2rem; }
    h1 { font-size: 1.8rem; color: #fff; margin-bottom: 0.25rem; }
    .subtitle { color: #94a3b8; font-size: 0.9rem; margin-bottom: 2rem; }
    .badge { display: inline-flex; align-items: center; gap: 6px; background: #16a34a22; border: 1px solid #16a34a55; color: #4ade80; font-size: 0.75rem; padding: 2px 10px; border-radius: 999px; margin-bottom: 2rem; }
    .dot { width: 8px; height: 8px; background: #4ade80; border-radius: 50%; animation: pulse 1.5s infinite; }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
    .card { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 1.25rem; }
    .card-label { font-size: 0.7rem; text-transform: uppercase; letter-spacing: .08em; color: #64748b; margin-bottom: 0.5rem; }
    .card-value { font-size: 2rem; font-weight: 700; color: #fff; }
    .card-sub { font-size: 0.75rem; color: #64748b; margin-top: 0.25rem; }
    table { width: 100%; border-collapse: collapse; background: #1e293b; border: 1px solid #334155; border-radius: 12px; overflow: hidden; }
    th { text-align: left; font-size: 0.7rem; text-transform: uppercase; letter-spacing:.08em; color: #64748b; padding: .75rem 1rem; background: #0f172a; }
    td { padding: .75rem 1rem; border-top: 1px solid #334155; font-size: 0.875rem; }
    .pill { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 0.7rem; font-weight: 600; }
    .pill-green { background: #16a34a22; color: #4ade80; }
    .pill-blue { background: #1d4ed822; color: #60a5fa; }
    .pill-yellow { background: #ca8a0422; color: #fbbf24; }
    .pill-red { background: #dc262622; color: #f87171; }
    .pill-gray { background: #33415522; color: #94a3b8; }
    .api-link { display: inline-block; margin-top: 1rem; color: #60a5fa; font-size: 0.85rem; text-decoration: none; }
    .api-link:hover { text-decoration: underline; }
    footer { margin-top: 2rem; color: #475569; font-size: 0.75rem; }
  </style>
</head>
<body>
  <h1>⚡ CyberFlow — Servidor Local</h1>
  <p class="subtitle">Panel de diagnóstico del servidor backend en tiempo real</p>
  <div class="badge"><div class="dot"></div> En línea · Puerto ${process.env.PORT || 5000}</div>

  <div class="grid">
    <div class="card">
      <div class="card-label">Equipos Totales</div>
      <div class="card-value">${db.equipos.length}</div>
      <div class="card-sub">registrados en la red</div>
    </div>
    <div class="card">
      <div class="card-label">Agentes Conectados</div>
      <div class="card-value">${equiposConectados}</div>
      <div class="card-sub">sockets de PC cliente activos</div>
    </div>
    <div class="card">
      <div class="card-label">Equipos Ocupados</div>
      <div class="card-value">${equiposOcupados}</div>
      <div class="card-sub">sesiones en curso</div>
    </div>
    <div class="card">
      <div class="card-label">Ingresos del Día</div>
      <div class="card-value">$${parseFloat(db.dailyRevenue).toFixed(2)}</div>
      <div class="card-sub">acumulado en db.json</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Equipo</th>
        <th>Estado</th>
        <th>Agente Local</th>
        <th>Cliente</th>
        <th>Tipo</th>
      </tr>
    </thead>
    <tbody>
      ${db.equipos.map(eq => `
      <tr>
        <td><strong>${eq.nombre}</strong></td>
        <td>
          ${eq.estado === 'Disponible' ? '<span class="pill pill-green">Disponible</span>' : ''}
          ${eq.estado === 'Ocupado' ? '<span class="pill pill-blue">Ocupado</span>' : ''}
          ${eq.estado === 'Mantenimiento' ? '<span class="pill pill-red">Mantenimiento</span>' : ''}
        </td>
        <td>
          ${eq.conectado
            ? '<span class="pill pill-green">● En línea</span>'
            : '<span class="pill pill-gray">○ Sin conexión</span>'}
        </td>
        <td>${eq.cliente || '—'}</td>
        <td><span class="pill pill-gray">${eq.tipo}</span></td>
      </tr>`).join('')}
    </tbody>
  </table>

  <a class="api-link" href="/api/estado">📦 Ver datos en JSON crudo → /api/estado</a>

  <footer>
    Servidor iniciado · CyberFlow Ciber-Mall · Refrescar para actualizar datos
  </footer>
</body>
</html>`);
});

// Ruta API: devuelve el estado completo del sistema en JSON puro
app.get('/api/estado', (req, res) => {
  res.json(readDB());
});


const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Helper for database operations
function readDB() {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    try {
      return JSON.parse(fs.readFileSync(DB_TEMPLATE_PATH, 'utf8').replace(/^\uFEFF/, ''));
    } catch (templateError) {
      console.error('No se pudo cargar la base de datos de ejemplo:', templateError);
    }
    console.error('Error al leer la base de datos local:', error);
    return {
      equipos: [],
      tarifasConfig: {},
      dailyRevenue: 0,
      historialSesiones: []
    };
  }
}

function writeDB(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error al escribir en la base de datos local:', error);
  }
}

// Ensure all PC statuses start as connected: false on server boot
const db = readDB();
const sampleSpecs = new Set([
  'Ryzen 7 / RTX 3060',
  'Ryzen 5 / 8GB RAM / Office',
  'RTX 3070 / 32GB RAM / 240Hz'
]);
db.equipos = db.equipos.map(eq => {
  const wasSampleData = sampleSpecs.has(eq.specs);
  return {
    ...eq,
    ...(wasSampleData ? {
      specs: 'Sin datos del agente',
      nombreWindows: '',
      usuarioWindows: '',
      procesador: '',
      grafica: '',
      memoria: ''
    } : {}),
    conectado: false,
    tiempoInicio: null,
    estadoBloqueoMantenimiento: 'normal'
  };
});
writeDB(db);

// Map of PC ID -> Socket ID
const connectedClients = new Map();

function setMaintenanceLockState(id, state, notifyAgent = true) {
  const currentDB = readDB();
  const exists = currentDB.equipos.some(eq => eq.id === id);
  if (!exists) return;

  currentDB.equipos = currentDB.equipos.map(eq =>
    eq.id === id ? { ...eq, estadoBloqueoMantenimiento: state } : eq
  );
  writeDB(currentDB);
  io.emit('state:update', currentDB);

  if (!notifyAgent) return;
  const clientSocketId = connectedClients.get(id);
  if (clientSocketId) {
    io.to(clientSocketId).emit(state === 'desbloqueado' ? 'maintenance:unlock' : 'maintenance:lock');
  }
}

io.on('connection', (socket) => {
  console.log(`Nueva conexión establecida: ${socket.id}`);

  // Fetch and send initial state to the admin panel client
  socket.on('admin:getInitialState', () => {
    socket.emit('state:update', readDB());
  });

  // Client PC Registration (Agent)
  socket.on('client:register', (data) => {
    const { pcId } = data || {};
    if (!pcId) {
      socket.emit('client:error', { message: 'Falta el ID de este equipo.' });
      return;
    }

    const currentDB = readDB();
    const equipo = currentDB.equipos.find(eq => eq.id === pcId || eq.nombre === pcId);
    if (!equipo) {
      socket.emit('client:error', { message: `El ID ${pcId} no está registrado en el administrador.` });
      return;
    }

    const previousSocketId = connectedClients.get(equipo.id);
    connectedClients.set(equipo.id, socket.id);
    socket.pcId = equipo.id;
    if (previousSocketId && previousSocketId !== socket.id) {
      io.sockets.sockets.get(previousSocketId)?.disconnect(true);
    }

    const inventory = {
      nombreWindows: String(data.hostname || '').trim().slice(0, 100),
      usuarioWindows: String(data.windowsUser || '').trim().slice(0, 100),
      procesador: String(data.processor || '').trim().slice(0, 150),
      grafica: String(data.graphics || '').trim().slice(0, 200),
      memoria: String(data.memory || '').trim().slice(0, 40),
      specs: String(data.specs || '').trim().slice(0, 400)
    };
    currentDB.equipos = currentDB.equipos.map(eq =>
      eq.id === equipo.id ? {
        ...eq,
        conectado: true,
        nombreWindows: inventory.nombreWindows,
        usuarioWindows: inventory.usuarioWindows,
        procesador: inventory.procesador,
        grafica: inventory.grafica,
        memoria: inventory.memoria,
        specs: inventory.specs || 'Agente conectado; esperando inventario',
        ultimaConexion: new Date().toISOString()
      } : eq
    );
    writeDB(currentDB);
    io.emit('state:update', currentDB);

    // Send the authoritative session snapshot after registration/reconnection.
    const equipoActual = currentDB.equipos.find(eq => eq.id === equipo.id);
    const tiempoInicio = equipoActual?.tiempoInicio ?? null;
    const transcurridos = (equipoActual?.tiempoAcumulado || 0) + (tiempoInicio
      ? Math.max(0, Math.floor((Date.now() - tiempoInicio) / 1000))
      : 0);
    socket.emit('session:state', {
      estado: equipoActual?.estado || 'Disponible',
      cliente: equipoActual?.cliente || 'Invitado',
      tarifas: currentDB.tarifasConfig,
      segundosTranscurridos: transcurridos,
      tiempoLimiteSegundos: equipoActual?.tiempoLimiteSegundos ?? null,
      pausado: equipoActual?.estado === 'Ocupado' && !tiempoInicio,
      estadoBloqueoMantenimiento: equipoActual?.estadoBloqueoMantenimiento || 'normal'
    });
    console.log(`Equipo registrado: ${equipo.id} en socket ${socket.id}`);
  });

  // ADMIN ACTION: Start Session
  socket.on('admin:iniciarSesion', (data) => {
    const { id, cliente, duracionMinutos } = data;
    const minutosValidos = Number(duracionMinutos);
    const currentDB = readDB();
    currentDB.equipos = currentDB.equipos.map(eq => {
      if (eq.id === id) {
        return {
          ...eq,
          estado: 'Ocupado',
          tiempoInicio: Date.now(),
          tiempoAcumulado: 0,
          tiempoLimiteSegundos: Number.isFinite(minutosValidos) && minutosValidos > 0 ? Math.round(minutosValidos * 60) : null,
          sesionId: Date.now(),
          cliente: cliente || 'Invitado',
          estadoBloqueoMantenimiento: 'normal'
        };
      }
      return eq;
    });
    writeDB(currentDB);
    io.emit('state:update', currentDB);

    // Notify the client PC agent if connected
    const clientSocketId = connectedClients.get(id);
    if (clientSocketId) {
      io.to(clientSocketId).emit('session:start', {
        cliente: cliente || 'Invitado',
        tarifas: currentDB.tarifasConfig,
        tiempoLimiteSegundos: currentDB.equipos.find(eq => eq.id === id)?.tiempoLimiteSegundos ?? null
      });
    }
  });

  // ADMIN ACTION: Pause Session
  socket.on('admin:pausarSesion', (data) => {
    const { id, segundos } = data;
    const currentDB = readDB();
    currentDB.equipos = currentDB.equipos.map(eq => {
      if (eq.id === id && eq.estado === 'Ocupado') {
        return {
          ...eq,
          tiempoInicio: null,
          tiempoAcumulado: segundos,
          estadoBloqueoMantenimiento: 'normal'
        };
      }
      return eq;
    });
    writeDB(currentDB);
    io.emit('state:update', currentDB);

    // Notify the client PC agent
    const clientSocketId = connectedClients.get(id);
    if (clientSocketId) {
      io.to(clientSocketId).emit('session:pause');
    }
  });

  // ADMIN ACTION: Resume Session
  socket.on('admin:reanudarSesion', (data) => {
    const { id } = data;
    const currentDB = readDB();
    currentDB.equipos = currentDB.equipos.map(eq => {
      if (eq.id === id && eq.estado === 'Ocupado') {
        return {
          ...eq,
          tiempoInicio: Date.now(),
          estadoBloqueoMantenimiento: 'normal'
        };
      }
      return eq;
    });
    writeDB(currentDB);
    io.emit('state:update', currentDB);

    // Notify the client PC agent
    const clientSocketId = connectedClients.get(id);
    if (clientSocketId) {
      io.to(clientSocketId).emit('session:resume');
    }
  });

  // Maintenance lock controls are independent from session pause/resume.
  socket.on('admin:maintenanceLock', ({ id } = {}) => {
    if (id) setMaintenanceLockState(id, 'bloqueado');
  });

  socket.on('admin:maintenanceUnlock', ({ id } = {}) => {
    if (id) setMaintenanceLockState(id, 'desbloqueado');
  });

  socket.on('client:maintenanceLock', () => {
    if (socket.pcId) setMaintenanceLockState(socket.pcId, 'bloqueado', false);
  });

  socket.on('client:maintenanceUnlock', () => {
    if (socket.pcId) setMaintenanceLockState(socket.pcId, 'desbloqueado', false);
  });

  // ADMIN ACTION: Terminate Session (Collect)
  socket.on('admin:terminarSesion', (data) => {
    const { id, cobro, duracionStr, tipoCliente } = data;
    const currentDB = readDB();

    let updatedPCName = '';
    currentDB.equipos = currentDB.equipos.map(eq => {
      if (eq.id === id) {
        updatedPCName = eq.nombre;
        return {
          ...eq,
          estado: 'Disponible',
          tiempoInicio: null,
          tiempoAcumulado: 0,
          tiempoLimiteSegundos: null,
          estadoBloqueoMantenimiento: 'normal',
          sesionId: null,
          cliente: '',
          ultimaSesion: 'Hace un momento'
        };
      }
      return eq;
    });

    // Add to session history
    const ahora = new Date();
    const opciones = { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' };
    const fechaStr = ahora.toLocaleDateString('es-ES', opciones).replace('.', '');

    currentDB.historialSesiones = [
      {
        fecha: fechaStr,
        estacion: updatedPCName || id,
        duracion: duracionStr,
        tipoCliente: tipoCliente || 'Invitado',
        totalPagado: cobro
      },
      ...currentDB.historialSesiones
    ];

    // Add to daily revenue
    currentDB.dailyRevenue = parseFloat(currentDB.dailyRevenue) + parseFloat(cobro);

    writeDB(currentDB);
    io.emit('state:update', currentDB);

    // Lock the client PC screen and display bill
    const clientSocketId = connectedClients.get(id);
    if (clientSocketId) {
      io.to(clientSocketId).emit('session:lock', { cobro, duracionStr });
    }
  });

  // ADMIN ACTION: Toggle Maintenance
  socket.on('admin:toggleMantenimiento', (data) => {
    const { id } = data;
    const currentDB = readDB();
    currentDB.equipos = currentDB.equipos.map(eq => {
      if (eq.id === id) {
        const nuevoEstado = eq.estado === 'Mantenimiento' ? 'Disponible' : 'Mantenimiento';
        return {
          ...eq,
          estado: nuevoEstado,
          tiempoInicio: null,
          tiempoAcumulado: 0,
          tiempoLimiteSegundos: null,
          sesionId: null,
          cliente: ''
        };
      }
      return eq;
    });
    writeDB(currentDB);
    io.emit('state:update', currentDB);
  });

  // ADMIN ACTION: Save Rates Configuration
  socket.on('admin:saveTarifasConfig', (newConfig) => {
    const currentDB = readDB();
    currentDB.tarifasConfig = newConfig;
    writeDB(currentDB);
    io.emit('state:update', currentDB);
  });

  // Handle Socket Disconnection
  socket.on('disconnect', () => {
    console.log(`Conexión finalizada: ${socket.id}`);
      if (socket.pcId && connectedClients.get(socket.pcId) === socket.id) {
      connectedClients.delete(socket.pcId);
      console.log(`Equipo desconectado de red: ${socket.pcId}`);

      // Update connection state in db
      const currentDB = readDB();
      currentDB.equipos = currentDB.equipos.map(eq => {
        if (eq.id === socket.pcId) {
          return { ...eq, conectado: false };
        }
        return eq;
      });
      writeDB(currentDB);

      // Broadcast update
      io.emit('state:update', currentDB);
    }
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`Servidor local CyberFlow corriendo en el puerto ${PORT}`);
});
