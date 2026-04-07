import { useNavigate } from 'react-router-dom'
import { Camera, Map, Eye, Accessibility, Zap, Shield, ChevronLeft, ChevronRight, Navigation } from 'lucide-react'
import { useApp } from '../contexts/AppContext'
import { useEffect, useState } from 'react'

export default function Home() {
const { t, settings, updateSettings, speak, installPrompt, installApp } = useApp()

  const navigate = useNavigate()
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    setTimeout(() => setAnimated(true), 100)
    speak(t('welcomeTitle') + '. ' + t('welcomeDesc'))
  }, [])

  const modes = [
    { id: 'visual', icon: Eye, label: t('visualImpairment'), color: 'var(--primary)', desc: 'إرشادات صوتية وقراءة اللافتات' },
    { id: 'motor', icon: Accessibility, label: t('motorImpairment'), color: 'var(--accent)', desc: 'أزرار كبيرة ومسارات مهيأة' },
    { id: 'both', icon: Shield, label: t('bothModes'), color: 'var(--secondary)', desc: 'جميع الميزات مفعّلة' },
  ] as const

  const features = [
    { icon: Camera, title: t('feature1'), desc: t('feature1Desc'), color: 'var(--primary)', path: '/ar' },
    { icon: Navigation, title: t('feature2'), desc: t('feature2Desc'), color: 'var(--accent)', path: '/ar' },
    { icon: Zap, title: t('feature3'), desc: t('feature3Desc'), color: 'var(--warning)', path: '/ar' },
    { icon: Map, title: t('feature4'), desc: t('feature4Desc'), color: 'var(--secondary)', path: '/map' },
  ]

  const ChevronIcon = settings.lang === 'ar' ? ChevronLeft : ChevronRight

  return (
    <div style={{ padding: '24px 20px', maxWidth: 900, margin: '0 auto' }}>
      <div className={animated ? 'animate-fade-in' : ''} style={{ opacity: animated ? 1 : 0 }}>

        {/* Hero */}
        <div style={{ textAlign: 'center', padding: '40px 20px 32px', position: 'relative' }}>
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: 24 }}>
            <div className="animate-glow" style={{ width: 96, height: 96, borderRadius: 28, background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
              <Accessibility size={48} color="white" />
            </div>
            <div className="animate-spin-slow" style={{ position: 'absolute', inset: -8, borderRadius: 36, border: '2px dashed rgba(99,102,241,0.3)' }} />
          </div>
          <h1 style={{ fontSize: 'clamp(1.8rem, 5vw, 3rem)', fontWeight: 900, marginBottom: 12, lineHeight: 1.2 }}>
            <span className="gradient-text">{t('appName')}</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: 500, margin: '0 auto 32px', lineHeight: 1.7 }}>
            {t('welcomeDesc')}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/ar')}>
              <Camera size={20} />
              {t('startNavigation')}
              <ChevronIcon size={18} />
            </button>
            <button className="btn btn-outline btn-lg" onClick={() => navigate('/map')}>
              <Map size={20} />
              {t('map')}
            </button>
            {installPrompt && (
              <button className="btn btn-success btn-lg" onClick={installApp}>
                ⬇️ تثبيت التطبيق
              </button>
            )}
          </div>
        </div>

        {/* Mode Selection */}
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 16, color: 'var(--text-secondary)' }}>
            {t('chooseMode')}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            {modes.map(({ id, icon: Icon, label, color, desc }) => (
              <button
                key={id}
                onClick={() => { updateSettings({ mode: id }); speak(label) }}
                style={{
                  background: settings.mode === id ? `rgba(${id === 'visual' ? '99,102,241' : id === 'motor' ? '16,185,129' : '14,165,233'},0.15)` : 'var(--bg-card)',
                  border: `2px solid ${settings.mode === id ? color : 'var(--border)'}`,
                  borderRadius: 'var(--radius)',
                  padding: '20px 16px',
                  cursor: 'pointer',
                  transition: 'var(--transition)',
                  textAlign: 'right',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  boxShadow: settings.mode === id ? `0 0 20px ${color}33` : 'none',
                }}
              >
                <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={22} color={color} />
                </div>
                <div style={{ fontWeight: 700, color: settings.mode === id ? color : 'var(--text-primary)', fontSize: '0.95rem' }}>{label}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{desc}</div>
                {settings.mode === id && (
                  <div className="badge badge-primary" style={{ alignSelf: 'flex-start', marginTop: 4 }}>✓ محدد</div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Features */}
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 16, color: 'var(--text-secondary)' }}>
            المميزات الرئيسية
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            {features.map(({ icon: Icon, title, desc, color, path }) => (
              <div
                key={title}
                className="card"
                onClick={() => navigate(path)}
                style={{ cursor: 'pointer', padding: '20px 16px' }}
              >
                <div style={{ width: 48, height: 48, borderRadius: 14, background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                  <Icon size={24} color={color} />
                </div>
                <div style={{ fontWeight: 700, marginBottom: 6, fontSize: '0.95rem' }}>{title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {[
            { label: 'مباني مدعومة', value: '1+', color: 'var(--primary)' },
            { label: 'مسارات مهيأة', value: '100%', color: 'var(--accent)' },
            { label: 'لغات مدعومة', value: '2', color: 'var(--secondary)' },
          ].map(({ label, value, color }) => (
            <div key={label} className="stat-card" style={{ textAlign: 'center', padding: '16px 12px' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color }}>{value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
