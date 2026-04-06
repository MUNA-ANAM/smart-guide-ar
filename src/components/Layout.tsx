import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Home, Camera, Map, Settings, Shield, Menu, X, Eye, Accessibility } from 'lucide-react'
import { useApp } from '../contexts/AppContext'

export default function Layout({ children }: { children: React.ReactNode }) {
  const { t, settings } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navItems = [
    { path: '/', icon: Home, label: t('home') },
    { path: '/ar', icon: Camera, label: t('arView') },
    { path: '/map', icon: Map, label: t('map') },
    { path: '/settings', icon: Settings, label: t('settings') },
    { path: '/admin', icon: Shield, label: t('admin') },
  ]

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99, backdropFilter: 'blur(4px)' }}
        />
      )}

      <nav className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ padding: '24px 20px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--glow)' }}>
              <Accessibility size={22} color="white" />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{t('appName')}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t('appSubtitle')}</div>
            </div>
          </div>
        </div>

        <div style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
          {navItems.map(({ path, icon: Icon, label }) => (
            <a
              key={path}
              className={`nav-item ${location.pathname === path ? 'active' : ''}`}
              onClick={() => { navigate(path); setSidebarOpen(false) }}
              style={{ cursor: 'pointer' }}
            >
              <Icon size={20} />
              <span>{label}</span>
            </a>
          ))}
        </div>

        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', boxShadow: 'var(--glow-green)' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {settings.mode === 'visual' ? <><Eye size={12} style={{ display: 'inline', marginLeft: 4 }} />{t('visualImpairment')}</> :
               settings.mode === 'motor' ? <><Accessibility size={12} style={{ display: 'inline', marginLeft: 4 }} />{t('motorImpairment')}</> :
               t('bothModes')}
            </span>
          </div>
        </div>
      </nav>

      <div className="main-content" style={{ flex: 1 }}>
        <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(15,23,42,0.9)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border)', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button className="btn btn-ghost btn-icon" onClick={() => setSidebarOpen(v => !v)} style={{ display: 'flex' }}>
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Accessibility size={18} color="var(--primary-light)" />
            <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{t('appName')}</span>
          </div>
          <div style={{ width: 44 }} />
        </header>

        <main style={{ minHeight: 'calc(100vh - 64px)' }}>
          {children}
        </main>
      </div>
    </div>
  )
}
