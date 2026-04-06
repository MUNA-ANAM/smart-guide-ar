import { useState } from 'react'
import { Download, X, Smartphone } from 'lucide-react'
import { useApp } from '../contexts/AppContext'

export default function InstallBanner() {
  const { installPrompt, installApp, t } = useApp()
  const [dismissed, setDismissed] = useState(false)

  if (!installPrompt || dismissed) return null

  return (
    <div className="install-banner">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Smartphone size={22} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{t('installApp')}</div>
          <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>{t('installDesc')}</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        <button className="btn" style={{ background: 'white', color: '#4f46e5', padding: '8px 16px', fontSize: '0.875rem' }} onClick={installApp}>
          <Download size={16} />
          {t('install')}
        </button>
        <button className="btn" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', padding: '8px 16px', fontSize: '0.875rem' }} onClick={() => setDismissed(true)}>
          <X size={16} />
          {t('later')}
        </button>
      </div>
    </div>
  )
}
