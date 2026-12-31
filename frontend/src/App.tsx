import { Navigate, Route, Routes } from 'react-router-dom'

import Layout from './components/Layout'
import RutaProtegida from './components/RutaProtegida'
import InicioPage from './pages/InicioPage'
import LoginPage from './pages/LoginPage'
import NuevaEntradaPage from './pages/NuevaEntradaPage'
import NuevaSalidaPage from './pages/NuevaSalidaPage'
import RemitoDetallePage from './pages/RemitoDetallePage'
import RemitosPage from './pages/RemitosPage'
import ReportesPage from './pages/ReportesPage'
import StockPage from './pages/StockPage'
import TurnosPage from './pages/TurnosPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<RutaProtegida />}>
        <Route element={<Layout />}>
          <Route path="/" element={<InicioPage />} />
          <Route path="/remitos" element={<RemitosPage />} />
          <Route path="/remitos/nueva-entrada" element={<NuevaEntradaPage />} />
          <Route path="/remitos/nueva-salida" element={<NuevaSalidaPage />} />
          <Route path="/remitos/:id" element={<RemitoDetallePage />} />
          <Route path="/stock" element={<StockPage />} />
          <Route path="/turnos" element={<TurnosPage />} />
          <Route path="/reportes" element={<ReportesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}