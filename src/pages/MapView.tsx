import { useState, useRef, useEffect } from 'react'
import { Map, Navigation, Elevator, ArrowUp, Accessibility, Toilet, Car, DoorOpen, DoorClosed, Info, ZoomIn, ZoomOut } from 'lucide-react'
import { useApp } from '../contexts/AppContext'
import { getBuildings, findShortestPath, Point } from '../utils/storage'

const pointTypeIcons: Record<string, string> = {
  elevator: '🛗', ramp: '♿', toilet: '🚻', entrance: '🚪', exit: '🚪', parking: '🅿️', reception: '📋', other: '📍'
}
const pointTypeColors: Record<string, string> = {
  elevator: '#6366f1', ramp: '#10b981', toilet: '#0ea5e9', entrance: '#f59e0b', exit: '#ef4444', parking: '#8b5cf6', reception: '#06b6d4', other: '#94a3b8'
}

export default function MapView() {
  const { t, settings, speak, toast } = useApp()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [selectedBuilding, setSelectedBuilding] = useState(0)
  const [selectedFloor, setSelectedFloor] = useState(0)
  const [selectedPoint, setSelectedPoint] = useState<Point | null>(null)
  const [fromPoint, setFromPoint] = useState<string>('')
  const [toPoint, setToPoint] = useState<string>('')
  const [activePath, setActivePath] = useState<string[]>([])
  const [zoom, setZoom] = useState(1)
  const [showPathOnly, setShowPathOnly] = useState(false)

  const buildings = getBuildings()
  const building = buildings[selectedBuilding]
  const floor = building?.floors[selectedFloor]
  const points = floor?.points || []
  const paths = floor?.paths || []

  useEffect(() => {
    drawMap()
  }, [selectedFloor, selectedBuilding, activePath, zoom, selectedPoint])

  const drawMap = () => {
    const canvas = canvasRef.current
    if (!canvas || !floor) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const W = canvas.width
    const H = canvas.height
    ctx.clearRect(0, 0, W, H)
    ctx.save()
    ctx.scale(zoom, zoom)
    const w = W / zoom
    const h = H / zoom

    // Background grid
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(99,102,241,0.08)'
    ctx.lineWidth = 1
    for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke() }
    for (let y = 0; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke() }

    // Building outline
    ctx.strokeStyle = 'rgba(99,102,241,0.3)'
    ctx.lineWidth = 2
    ctx.strokeRect(30, 30, w - 60, h - 60)
    ctx.fillStyle = 'rgba(30,41,59,0.5)'
    ctx.fillRect(30, 30, w - 60, h - 60)

    // Draw paths
    paths.forEach(path => {
      const from = points.find(p => p.id === path.from)
      const to = points.find(p => p.id === path.to)
      if (!from || !to) return
      const fx = (from.x / 100) * (w - 80) + 40
      const fy = (from.y / 100) * (h - 80) + 40
      const tx = (to.x / 100) * (w - 80) + 40
      const ty = (to.y / 100) * (h - 80) + 40
      const isActive = activePath.includes(path.from) && activePath.includes(path.to)
      ctx.beginPath()
      ctx.moveTo(fx, fy)
      ctx.lineTo(tx, ty)
      if (isActive) {
        ctx.strokeStyle = '#10b981'
        ctx.lineWidth = 4
        ctx.setLineDash([12, 6])
        const grad = ctx.createLinearGradient(fx, fy, tx, ty)
        grad.addColorStop(0, '#6366f1')
        grad.addColorStop(1, '#10b981')
        ctx.strokeStyle = grad
      } else {
        ctx.strokeStyle = path.accessible ? 'rgba(99,102,241,0.3)' : 'rgba(239,68,68,0.2)'
        ctx.lineWidth = path.accessible ? 2 : 1
        ctx.setLineDash(path.accessible ? [] : [4, 4])
      }
      ctx.stroke()
      ctx.setLineDash([])
    })

    // Draw points
    points.forEach(point => {
      const px = (point.x / 100) * (w - 80) + 40
      const py = (point.y / 100) * (h - 80) + 40
      const color = pointTypeColors[point.type] || '#94a3b8'
      const isSelected = selectedPoint?.id === point.id
      const isInPath = activePath.includes(point.id)

      // Glow
      if (isSelected || isInPath) {
        const grd = ctx.createRadialGradient(px, py, 0, px, py, 30)
        grd.addColorStop(0, `${color}44`)
        grd.addColorStop(1, 'transparent')
        ctx.fillStyle = grd
        ctx.beginPath()
        ctx.arc(px, py, 30, 0, Math.PI * 2)
        ctx.fill()
      }

      // Circle
      ctx.beginPath()
      ctx.arc(px, py, isSelected ? 18 : 14, 0, Math.PI * 2)
      ctx.fillStyle = isInPath ? '#10b981' : color
      ctx.fill()
      ctx.strokeStyle = 'white'
      ctx.lineWidth = 2
      ctx.stroke()

      // Icon text
      ctx.font = `${isSelected ? 14 : 12}px sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(pointTypeIcons[point.type] || '📍', px, py)

      // Label
      ctx.font = `bold ${isSelected ? 13 : 11}px Cairo, sans-serif`
      ctx.fillStyle = isSelected ? color : 'rgba(241,245,249,0.9)'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.fillText(point.name, px, py + 18)
    })

    ctx.restore()
  }

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = (e.clientX - rect.left) / zoom
    const y = (e.clientY - rect.top) / zoom
    const w = canvas.width / zoom
    const h = canvas.height / zoom
    for (const point of points) {
      const px = (point.x / 100) * (w - 80) + 40
      const py = (point.y / 100) * (h - 80) + 40
      if (Math.sqrt((x - px) ** 2 + (y - py) ** 2) < 20) {
        setSelectedPoint(point)
        speak(point.name + (point.description ? '. ' + point.description : ''))
        return
      }
    }
    setSelectedPoint(null)
  }

  const calculatePath = () => {
    if (!fromPoint || !toPoint) { toast('اختر نقطة البداية والوجهة', 'error'); return }
    const path = findShortestPath(points, paths, fromPoint, toPoint)
    if (path.length === 0) { toast('لا يوجد مسار مهيأ بين النقطتين', 'error'); return }
    setActivePath(path)
    const names = path.map(id => points.find(p => p.id === id)?.name).filter(Boolean)
    speak(`المسار: ${names.join(', ثم ')}`)
    toast(t('accessiblePath') + ': ' + names.length + ' نقاط', 'success')
  }

  return (
    <div style={{ padding: '20px', maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, var(--secondary), #0284c7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Map size={22} color="white" />
        </div>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: '1.3rem' }}>{t('map')}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{building?.name || t('selectBuilding')}</p>
        </div>
      </div>

      {/* Building & Floor Selector */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 150 }}>
          <label>{t('buildings')}</label>
          <select value={selectedBuilding} onChange={e => { setSelectedBuilding(+e.target.value); setSelectedFloor(0); setActivePath([]) }}>
            {buildings.map((b, i) => <option key={b.id} value={i}>{b.name}</option>)}
          </select>
        </div>
        <div style={{ flex: 1, minWidth: 150 }}>
          <label>{t('floors')}</label>
          <select value={selectedFloor} onChange={e => { setSelectedFloor(+e.target.value); setActivePath([]) }}>
            {building?.floors.map((f, i) => <option key={f.id} value={i}>{f.name}</option>)}
          </select>
        </div>
      </div>

      {/* Path Finder */}
      <div className="card" style={{ marginBottom: 16, padding: '16px' }}>
        <div style={{ fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Navigation size={18} color="var(--accent)" />
          {t('accessiblePath')}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, alignItems: 'end' }}>
          <div>
            <label>من</label>
            <select value={fromPoint} onChange={e => setFromPoint(e.target.value)}>
              <option value="">اختر نقطة البداية</option>
              {points.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label>إلى</label>
            <select value={toPoint} onChange={e => setToPoint(e.target.value)}>
              <option value="">اختر الوجهة</option>
              {points.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <button className="btn btn-success" onClick={calculatePath} style={{ height: 46 }}>
            <Navigation size={16} />
            ابحث
          </button>
        </div>
        {activePath.length > 0 && (
          <div style={{ marginTop: 12, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>المسار:</span>
            {activePath.map((id, i) => {
              const p = points.find(pt => pt.id === id)
              return (
                <span key={id} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>{p?.name}</span>
                  {i < activePath.length - 1 && <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>←</span>}
                </span>
              )
            })}
            <button className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => setActivePath([])}>مسح</button>
          </div>
        )}
      </div>

      {/* Map Canvas */}
      <div className="map-container" style={{ marginBottom: 16, position: 'relative' }}>
        <canvas
          ref={canvasRef}
          width={800}
          height={500}
          onClick={handleCanvasClick}
          style={{ width: '100%', height: 'auto', cursor: 'pointer', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}
        />
        <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}>
          <button className="btn btn-ghost btn-icon glass" onClick={() => setZoom(z => Math.min(2, z + 0.2))}><ZoomIn size={16} /></button>
          <button className="btn btn-ghost btn-icon glass" onClick={() => setZoom(z => Math.max(0.5, z - 0.2))}><ZoomOut size={16} /></button>
          <span className="glass" style={{ padding: '6px 10px', borderRadius: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{Math.round(zoom * 100)}%</span>
        </div>
      </div>

      {/* Selected Point Info */}
      {selectedPoint && (
        <div className="card animate-slide-up" style={{ marginBottom: 16, border: `1px solid ${pointTypeColors[selectedPoint.type]}44` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: `${pointTypeColors[selectedPoint.type]}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
              {pointTypeIcons[selectedPoint.type]}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: pointTypeColors[selectedPoint.type] }}>{selectedPoint.name}</div>
              {selectedPoint.description && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>{selectedPoint.description}</div>}
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                {selectedPoint.accessible && <span className="badge badge-success">♿ مهيأ لذوي الإعاقة</span>}
                {selectedPoint.qrCode && <span className="badge badge-primary">QR متاح</span>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn btn-outline" style={{ padding: '8px 12px', fontSize: '0.8rem' }} onClick={() => { setFromPoint(selectedPoint.id); toast('تم تحديد نقطة البداية', 'info') }}>من هنا</button>
              <button className="btn btn-primary" style={{ padding: '8px 12px', fontSize: '0.8rem' }} onClick={() => { setToPoint(selectedPoint.id); toast('تم تحديد الوجهة', 'info') }}>إلى هنا</button>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="card" style={{ padding: '16px' }}>
        <div style={{ fontWeight: 600, marginBottom: 10, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>دليل الرموز</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
          {Object.entries(pointTypeIcons).map(([type, icon]) => (
            <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: `${pointTypeColors[type]}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', border: `1px solid ${pointTypeColors[type]}44` }}>{icon}</div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {type === 'elevator' ? t('elevator') : type === 'ramp' ? t('ramp') : type === 'toilet' ? t('accessibleToilet') : type === 'entrance' ? t('entrance') : type === 'exit' ? t('exit') : type === 'parking' ? t('parking') : type === 'reception' ? t('reception') : 'أخرى'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
