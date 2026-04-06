import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './contexts/AppContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import ARView from './pages/ARView'
import MapView from './pages/MapView'
import SettingsPage from './pages/SettingsPage'
import AdminPage from './pages/AdminPage'
import Toast from './components/Toast'
import InstallBanner from './components/InstallBanner'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/ar" element={<ARView />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </Layout>
        <Toast />
        <InstallBanner />
      </BrowserRouter>
    </AppProvider>
  )
}
