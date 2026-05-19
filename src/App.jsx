import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './components/DashboardLayout';
import EquiposPage from './pages/EquiposPage';
import TarifasPage from './pages/TarifasPage';
import DashboardPage from './pages/DashboardPage';
import ImpresionPage from './pages/ImpresionPage';
import ReportesPage from './pages/ReportesPage';
import { EquipmentProvider } from './context/EquipmentContext';

function App() {
  return (
    <EquipmentProvider>
      <BrowserRouter>
        <DashboardLayout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/equipos" element={<EquiposPage />} />
            <Route path="/tarifas" element={<TarifasPage />} />
            <Route path="/impresion" element={<ImpresionPage />} />
            <Route path="/reportes" element={<ReportesPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </DashboardLayout>
      </BrowserRouter>
    </EquipmentProvider>
  );
}

export default App;
