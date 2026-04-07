import { useState, useEffect } from 'react'
import { Download, X, Smartphone, Share } from 'lucide-react'
import { useApp } from '../contexts/AppContext'

export default function InstallBanner() {
  const { installPrompt, installApp, t } = useApp()
  const [dismissed, setDismissed] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
    setIsIOS(ios)
    const installed = window.matchMedia('(display-mode: standalone)').matches
    setIsInstalled(installed)
  }, [])

  if (dismissed || isInstalled) return null
  if (!installPrompt && !isIOS) return null

  if (isIOS) {
    return (
      <div className="install-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Share size={22} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{t('installApp')}</div>
            <div style={{ fontSize: '0.75rem', opacity: 0.85 }}>اضغط زر المشاركة ثم "إضافة للشاشة الرئيسية"</div>
          </div>
        </div>
        <button className="btn" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', padding: '8px 16px', fontSize: '0.875rem', flexShrink: 0 }} onClick={() => setDismissed(true)}>
          <X size={16} />
        </button>
      </div>
    )
  }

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
        </button>
      </div>
    </div>
  )
}
