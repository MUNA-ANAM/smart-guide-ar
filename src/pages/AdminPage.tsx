import { useState } from 'react'
import { Shield, Building2, Layers, MapPin, QrCode, Plus, Trash2, Edit2, BarChart2, Users, Navigation, CheckCircle } from 'lucide-react'
import { useApp } from '../contexts/AppContext'
import { Building, Floor, Point, generateId } from '../utils/storage'
import QRCode from 'qrcode'

type Tab = 'stats' | 'buildings' | 'floors' | 'points' | 'qr'

export default function AdminPage() {
  const { t, buildings, setBuildings, toast } = useApp()
  const [tab, setTab] = useState<Tab>('stats')
  const [selectedBuildingIdx, setSelectedBuildingIdx] = useState(0)
  const [selectedFloorIdx, setSelectedFloorIdx] = useState(0)
  const [showAddBuilding, setShowAddBuilding] = useState(false)
  const [showAddFloor, setShowAddFloor] = useState(false)
  const [showAddPoint, setShowAddPoint] = useState(false)
  const [showQR, setShowQR] = useState<string | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [editingBuilding, setEditingBuilding] = useState<Building | null>(null)
  const [newBuilding, setNewBuilding] = useState({ name: '', description: '' })
  const [newFloor, setNewFloor] = useState({ name: '', level: 0 })
  const [newPoint, setNewPoint] = useState({ name: '', type: 'entrance' as Point['type'], x: 50, y: 50, description: '', accessible: true })

  const building = buildings[selectedBuildingIdx]
  const floor = building?.floors[selectedFloorIdx]
  const points = floor?.points || []
  const totalPoints = buildings.reduce((a, b) => a + b.floors.reduce((c, d) => c + d.points.length, 0), 0)
  const totalFloors = buildings.reduce((a, b) => a + b.floors.length, 0)

  const addBuilding = () => {
    if (!newBuilding.name.trim()) { toast('أدخل اسم المبنى', 'error'); return }
    const b: Building = { id: generateId(), name: newBuilding.name, description: newBuilding.description, floors: [], createdAt: Date.now() }
    setBuildings([...buildings, b])
    setNewBuilding({ name: '', description: '' })
    setShowAddBuilding(false)
    toast(t('buildingAdded'), 'success')
  }

  const deleteBuilding = (idx: number) => {
    if (!confirm(t('confirmDelete'))) return
    const updated = buildings.filter((_, i) => i !== idx)
    setBuildings(updated)
    setSelectedBuildingIdx(0)
    toast('تم حذف المبنى', 'success')
  }

  const addFloor = () => {
    if (!newFloor.name.trim()) { toast('أدخل اسم الطابق', 'error'); return }
    const f: Floor = { id: generateId(), name: newFloor.name, level: newFloor.level, points: [], paths: [] }
    const updated = buildings.map((b, i) => i === selectedBuildingIdx ? { ...b, floors: [...b.floors, f] } : b)
    setBuildings(updated)
    setNewFloor({ name: '', level: 0 })
    setShowAddFloor(false)
    toast('تمت إضافة الطابق', 'success')
  }

  const deleteFloor = (floorIdx: number) => {
    if (!confirm(t('confirmDelete'))) return
    const updated = buildings.map((b, i) => i === selectedBuildingIdx ? { ...b, floors: b.floors.filter((_, fi) => fi !== floorIdx) } : b)
    setBuildings(updated)
    setSelectedFloorIdx(0)
    toast('تم حذف الطابق', 'success')
  }

  const addPoint = () => {
    if (!newPoint.name.trim()) { toast('أدخل اسم النقطة', 'error'); return }
    const qrCode = `QR-${generateId().toUpperCase()}`
    const p: Point = { id: generateId(), name: newPoint.name, type: newPoint.type, x: newPoint.x, y: newPoint.y, description: newPoint.description, accessible: newPoint.accessible, qrCode }
    const updated = buildings.map((b, bi) => bi === selectedBuildingIdx ? {
      ...b, floors: b.floors.map((f, fi) => fi === selectedFloorIdx ? { ...f, points: [...f.points, p] } : f)
    } : b)
    setBuildings(updated)
    setNewPoint({ name: '', type: 'entrance', x: 50, y: 50, description: '', accessible: true })
    setShowAddPoint(false)
    toast(t('pointAdded'), 'success')
  }

  const deletePoint = (pointId: string) => {
    if (!confirm(t('confirmDelete'))) return
    const updated = buildings.map((b, bi) => bi === selectedBuildingIdx ? {
      ...b, floors: b.floors.map((f, fi) => fi === selectedFloorIdx ? { ...f, points: f.points.filter(p => p.id !== pointId) } : f)
    } : b)
    setBuildings(updated)
    toast('تم حذف النقطة', 'success')
  }

  const generateQR = async (point: Point) => {
    try {
      const url = await QRCode.toDataURL(point.qrCode || point.id, { width: 300, margin: 2, color: { dark: '#0f172a', light: '#ffffff' } })
      setQrDataUrl(url)
      setShowQR(point.name)
      toast(t('qrGenerated'), 'success')
    } catch { toast('فشل توليد QR', 'error') }
  }

  const tabs = [
    { id: 'stats', icon: BarChart2, label: t('statistics') },
    { id: 'buildings', icon: Building2, label: t('buildings') },
    { id: 'floors', icon: Layers, label: t('floors') },
    { id: 'points', icon: MapPin, label: t('points') },
    { id: 'qr', icon: QrCode, label: 'QR Codes' },
  ] as const

  const pointTypes: Point['type'][] = ['elevator', 'ramp', 'toilet', 'entrance', 'exit', 'parking', 'reception', 'other']
  const typeLabels: Record<string, string> = { elevator: t('elevator'), ramp: t('ramp'), toilet: t('accessibleToilet'), entrance: t('entrance'), exit: t('exit'), parking: t('parking'), reception: t('reception'), other: 'أخرى' }

  return (
    <div style={{ padding: '12px', maxWidth: 900, margin: '0 auto', paddingBottom: 80 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Shield size={22} color="white" />
        </div>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: '1.3rem' }}>{t('admin')}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>إدارة المباني والمسارات</p>
        </div>
      </div>

      {/* Tabs - Bottom Bar */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, display: 'flex', background: 'var(--surface)', borderTop: '1px solid var(--border)', zIndex: 100, paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {tabs.map(({ id, icon: Icon, label }) => (
          <button key={id} onClick={() => setTab(id)} title={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, padding: '8px 2px', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.6rem', background: tab === id ? 'rgba(99,102,241,0.1)' : 'transparent', color: tab === id ? 'var(--primary-light)' : 'var(--text-muted)', borderTop: tab === id ? '2px solid var(--primary)' : '2px solid transparent', minWidth: 0 }}>
            <Icon size={tab === id ? 22 : 18} />
            <span style={{ fontSize: '0.55rem', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', padding: '0 2px' }}>{label}</span>
          </button>
        ))}
      </div>

      {/* Stats Tab */}
      {tab === 'stats' && (
        <div className="animate-fade-in">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 16 }}>
            {[
              { label: t('activeBuildings'), value: buildings.length, icon: Building2, color: 'var(--primary)' },
              { label: t('floors'), value: totalFloors, icon: Layers, color: 'var(--secondary)' },
              { label: t('points'), value: totalPoints, icon: MapPin, color: 'var(--accent)' },
              { label: 'مسارات مهيأة', value: buildings.reduce((a, b) => a + b.floors.reduce((c, d) => c + d.paths.filter(p => p.accessible).length, 0), 0), icon: Navigation, color: 'var(--warning)' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="stat-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={20} color={color} />
                  </div>
                  <span style={{ fontSize: '2rem', fontWeight: 900, color }}>{value}</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{label}</div>
              </div>
            ))}
          </div>
          <div className="card">
            <div style={{ fontWeight: 700, marginBottom: 16 }}>المباني المسجلة</div>
            {buildings.map((b, i) => (
              <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building2 size={18} color="var(--primary-light)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{b.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.floors.length} طوابق · {b.floors.reduce((a, f) => a + f.points.length, 0)} نقطة</div>
                </div>
                <span className="badge badge-success"><CheckCircle size={12} /> نشط</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Buildings Tab */}
      {tab === 'buildings' && (
        <div className="animate-fade-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontWeight: 700 }}>{t('buildings')}</h2>
            <button className="btn btn-primary" onClick={() => setShowAddBuilding(true)}><Plus size={16} />{t('addBuilding')}</button>
          </div>
          {buildings.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              <Building2 size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
              <div>{t('noBuildings')}</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {buildings.map((b, i) => (
                <div key={b.id} className="card" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Building2 size={22} color="var(--primary-light)" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700 }}>{b.name}</div>
                    {b.description && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{b.description}</div>}
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{b.floors.length} طوابق</div>
                  </div>
                  <button className="btn btn-danger btn-icon" onClick={() => deleteBuilding(i)} title={t('deleteBuilding')}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Floors Tab */}
      {tab === 'floors' && (
        <div className="animate-fade-in">
          <div style={{ marginBottom: 16 }}>
            <label>{t('buildings')}</label>
            <select value={selectedBuildingIdx} onChange={e => { setSelectedBuildingIdx(+e.target.value); setSelectedFloorIdx(0) }}>
              {buildings.map((b, i) => <option key={b.id} value={i}>{b.name}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontWeight: 700 }}>{t('floors')}</h2>
            <button className="btn btn-primary" onClick={() => setShowAddFloor(true)} disabled={!building}><Plus size={16} />{t('addFloor')}</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {building?.floors.map((f, fi) => (
              <div key={f.id} className="card" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(14,165,233,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--secondary)', fontSize: '1.1rem' }}>{f.level}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{f.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{f.points.length} نقطة · {f.paths.length} مسار</div>
                </div>
                <button className="btn btn-danger btn-icon" onClick={() => deleteFloor(fi)}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Points Tab */}
      {tab === 'points' && (
        <div className="animate-fade-in">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            <div>
              <label>{t('buildings')}</label>
              <select value={selectedBuildingIdx} onChange={e => { setSelectedBuildingIdx(+e.target.value); setSelectedFloorIdx(0) }}>
                {buildings.map((b, i) => <option key={b.id} value={i}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label>{t('floors')}</label>
              <select value={selectedFloorIdx} onChange={e => setSelectedFloorIdx(+e.target.value)}>
                {building?.floors.map((f, i) => <option key={f.id} value={i}>{f.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontWeight: 700 }}>{t('points')}</h2>
            <button className="btn btn-primary" onClick={() => setShowAddPoint(true)} disabled={!floor}><Plus size={16} />{t('addPoint')}</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {points.map(p => (
              <div key={p.id} className="card" style={{ padding: '14px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ fontSize: '1.3rem' }}>
                  {p.type === 'elevator' ? '🛗' : p.type === 'ramp' ? '♿' : p.type === 'toilet' ? '🚻' : p.type === 'entrance' ? '🚪' : p.type === 'exit' ? '🚪' : p.type === 'parking' ? '🅿️' : p.type === 'reception' ? '📋' : '📍'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{typeLabels[p.type]} · X:{p.x} Y:{p.y}</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {p.accessible && <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>♿</span>}
                  <button className="btn btn-ghost btn-icon" onClick={() => generateQR(p)} title={t('generateQR')}><QrCode size={16} /></button>
                  <button className="btn btn-danger btn-icon" onClick={() => deletePoint(p.id)}><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QR Tab */}
      {tab === 'qr' && (
        <div className="animate-fade-in">
          <h2 style={{ fontWeight: 700, marginBottom: 16 }}>توليد رموز QR</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            <div>
              <label>{t('buildings')}</label>
              <select value={selectedBuildingIdx} onChange={e => { setSelectedBuildingIdx(+e.target.value); setSelectedFloorIdx(0) }}>
                {buildings.map((b, i) => <option key={b.id} value={i}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label>{t('floors')}</label>
              <select value={selectedFloorIdx} onChange={e => setSelectedFloorIdx(+e.target.value)}>
                {building?.floors.map((f, i) => <option key={f.id} value={i}>{f.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
            {points.map(p => (
              <div key={p.id} className="card" style={{ padding: '16px', textAlign: 'center', cursor: 'pointer' }} onClick={() => generateQR(p)}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>
                  {p.type === 'elevator' ? '🛗' : p.type === 'ramp' ? '♿' : p.type === 'toilet' ? '🚻' : p.type === 'entrance' ? '🚪' : '📍'}
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 8 }}>{p.name}</div>
                <button className="btn btn-primary" style={{ width: '100%', padding: '8px', fontSize: '0.8rem' }}>
                  <QrCode size={14} />
                  {t('generateQR')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Building Modal */}
      {showAddBuilding && (
        <div className="modal-overlay" onClick={() => setShowAddBuilding(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: 20 }}>{t('addBuilding')}</h3>
            <div className="form-group"><label>{t('name')}</label><input value={newBuilding.name} onChange={e => setNewBuilding(p => ({ ...p, name: e.target.value }))} placeholder="اسم المبنى" /></div>
            <div className="form-group"><label>{t('description')}</label><textarea value={newBuilding.description} onChange={e => setNewBuilding(p => ({ ...p, description: e.target.value }))} placeholder="وصف المبنى" rows={3} /></div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={addBuilding}>{t('save')}</button>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowAddBuilding(false)}>{t('cancel')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Floor Modal */}
      {showAddFloor && (
        <div className="modal-overlay" onClick={() => setShowAddFloor(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: 20 }}>{t('addFloor')}</h3>
            <div className="form-group"><label>{t('name')}</label><input value={newFloor.name} onChange={e => setNewFloor(p => ({ ...p, name: e.target.value }))} placeholder="اسم الطابق" /></div>
            <div className="form-group"><label>رقم الطابق</label><input type="number" value={newFloor.level} onChange={e => setNewFloor(p => ({ ...p, level: +e.target.value }))} /></div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={addFloor}>{t('save')}</button>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowAddFloor(false)}>{t('cancel')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Point Modal */}
      {showAddPoint && (
        <div className="modal-overlay" onClick={() => setShowAddPoint(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: 20 }}>{t('addPoint')}</h3>
            <div className="form-group"><label>{t('name')}</label><input value={newPoint.name} onChange={e => setNewPoint(p => ({ ...p, name: e.target.value }))} placeholder="اسم النقطة" /></div>
            <div className="form-group">
              <label>{t('type')}</label>
              <select value={newPoint.type} onChange={e => setNewPoint(p => ({ ...p, type: e.target.value as Point['type'] }))}>
                {pointTypes.map(type => <option key={type} value={type}>{typeLabels[type]}</option>)}
              </select>
            </div>
            <div className="form-group"><label>{t('description')}</label><input value={newPoint.description} onChange={e => setNewPoint(p => ({ ...p, description: e.target.value }))} placeholder="وصف النقطة" /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group"><label>الموضع X (0-100)</label><input type="number" min={0} max={100} value={newPoint.x} onChange={e => setNewPoint(p => ({ ...p, x: +e.target.value }))} /></div>
              <div className="form-group"><label>الموضع Y (0-100)</label><input type="number" min={0} max={100} value={newPoint.y} onChange={e => setNewPoint(p => ({ ...p, y: +e.target.value }))} /></div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <input type="checkbox" id="accessible" checked={newPoint.accessible} onChange={e => setNewPoint(p => ({ ...p, accessible: e.target.checked }))} style={{ width: 18, height: 18 }} />
              <label htmlFor="accessible" style={{ margin: 0 }}>مهيأ لذوي الإعاقة ♿</label>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={addPoint}>{t('save')}</button>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowAddPoint(false)}>{t('cancel')}</button>
            </div>
          </div>
        </div>
      )}

      {/* QR Display Modal */}
      {showQR && qrDataUrl && (
        <div className="modal-overlay" onClick={() => setShowQR(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 16 }}>رمز QR - {showQR}</h3>
            <img src={qrDataUrl} alt="QR Code" style={{ width: 250, height: 250, margin: '0 auto 16px', display: 'block', borderRadius: 12 }} />
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 16 }}>{t('scanToLocate')}</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <a href={qrDataUrl} download={`qr-${showQR}.png`} className="btn btn-primary" style={{ flex: 1, textDecoration: 'none' }}>تحميل</a>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowQR(null)}>{t('cancel')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
