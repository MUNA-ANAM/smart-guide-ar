import { Settings, Eye, Accessibility, Volume2, Contrast, Type, Vibrate, Globe, Moon, Shield, Download } from 'lucide-react'
import { useApp } from '../contexts/AppContext'

export default function SettingsPage() {
  const { t, settings, updateSettings, speak, installPrompt, installApp } = useApp()

  const Toggle = ({ value, onChange, label, icon: Icon, color = 'var(--primary)' }: { value: boolean; onChange: (v: boolean) => void; label: string; icon: any; color?: string }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={18} color={color} />
        </div>
        <span style={{ fontWeight: 500 }}>{label}</span>
      </div>
      <button
        onClick={() => onChange(!value)}
        style={{
          width: 52, height: 28, borderRadius: 14, border: 'none', cursor: 'pointer',
          background: value ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : 'rgba(100,116,139,0.3)',
          position: 'relative', transition: 'all 0.3s ease', flexShrink: 0
        }}
      >
        <div style={{
          position: 'absolute', top: 3, width: 22, height: 22, borderRadius: '50%', background: 'white',
          transition: 'all 0.3s ease',
          right: value ? 3 : 'auto',
          left: value ? 'auto' : 3,
          boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
        }} />
      </button>
    </div>
  )

  return (
    <div style={{ padding: '20px', maxWidth: 600, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Settings size={22} color="white" />
        </div>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: '1.3rem' }}>{t('settings')}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>تخصيص تجربة الاستخدام</p>
        </div>
      </div>

      {/* Mode */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 16, color: 'var(--text-secondary)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>وضع الإعاقة</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { id: 'visual', icon: Eye, label: t('visualImpairment'), color: 'var(--primary)', desc: 'إرشادات صوتية وقراءة اللافتات' },
            { id: 'motor', icon: Accessibility, label: t('motorImpairment'), color: 'var(--accent)', desc: 'أزرار كبيرة ومسارات مهيأة' },
            { id: 'both', icon: Shield, label: t('bothModes'), color: 'var(--secondary)', desc: 'جميع الميزات مفعّلة' },
          ].map(({ id, icon: Icon, label, color, desc }) => (
            <button
              key={id}
              onClick={() => { updateSettings({ mode: id as any }); speak(label) }}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                background: settings.mode === id ? `${color}15` : 'transparent',
                border: `1.5px solid ${settings.mode === id ? color : 'var(--border)'}`,
                borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'var(--transition)',
                textAlign: 'right'
              }}
            >
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={20} color={color} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: settings.mode === id ? color : 'var(--text-primary)' }}>{label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{desc}</div>
              </div>
              {settings.mode === id && <div style={{ width: 20, height: 20, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: 'white', flexShrink: 0 }}>✓</div>}
            </button>
          ))}
        </div>
      </div>

      {/* Accessibility */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>إمكانية الوصول</div>
        <Toggle value={settings.voiceEnabled} onChange={v => updateSettings({ voiceEnabled: v })} label={t('voiceGuide')} icon={Volume2} color="var(--accent)" />
        <Toggle value={settings.highContrast} onChange={v => updateSettings({ highContrast: v })} label={t('highContrast')} icon={Contrast} color="var(--warning)" />
        <Toggle value={settings.largeText} onChange={v => updateSettings({ largeText: v })} label={t('largeText')} icon={Type} color="var(--secondary)" />
        <Toggle value={settings.vibration} onChange={v => updateSettings({ vibration: v })} label={t('vibration')} icon={Vibrate} color="var(--primary)" />
      </div>

      {/* Language */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 16, color: 'var(--text-secondary)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('language')}</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            { id: 'ar', label: 'العربية', flag: '🇸🇦', dir: 'RTL' },
            { id: 'en', label: 'English', flag: '🇺🇸', dir: 'LTR' },
          ].map(({ id, label, flag, dir }) => (
            <button
              key={id}
              onClick={() => updateSettings({ lang: id as any })}
              style={{
                padding: '14px', border: `1.5px solid ${settings.lang === id ? 'var(--primary)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-sm)', background: settings.lang === id ? 'rgba(99,102,241,0.1)' : 'transparent',
                cursor: 'pointer', transition: 'var(--transition)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6
              }}
            >
              <span style={{ fontSize: '1.5rem' }}>{flag}</span>
              <span style={{ fontWeight: 600, color: settings.lang === id ? 'var(--primary-light)' : 'var(--text-primary)' }}>{label}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{dir}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Install PWA */}
      {installPrompt && (
        <div className="card" style={{ marginBottom: 16, border: '1px solid rgba(99,102,241,0.4)', background: 'rgba(99,102,241,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Download size={22} color="var(--primary-light)" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>{t('installApp')}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('installDesc')}</div>
            </div>
            <button className="btn btn-primary" onClick={installApp} style={{ flexShrink: 0 }}>
              {t('install')}
            </button>
          </div>
        </div>
      )}

      {/* App Info */}
      <div className="card" style={{ textAlign: 'center', padding: '24px' }}>
        <div style={{ fontSize: '2rem', marginBottom: 8 }}>♿</div>
        <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: 4 }}>{t('appName')}</div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 12 }}>الإصدار 1.0.0</div>
        <div className="badge badge-success">تطوير منئ انعم</div>
      </div>
    </div>
  )
}
