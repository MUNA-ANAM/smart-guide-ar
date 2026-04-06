import { useEffect, useRef, useState, useCallback } from 'react'
import { Camera, CameraOff, Volume2, VolumeX, AlertTriangle, Navigation, QrCode, ArrowUp, ArrowRight, ArrowLeft, CheckCircle, Mic, MicOff, SwitchCamera } from 'lucide-react'
import { useApp } from '../contexts/AppContext'
import { getBuildings, findShortestPath, incrementNavigation } from '../utils/storage'

type NavStep = 'idle' | 'scanning' | 'navigating' | 'arrived'
type Direction = 'forward' | 'right' | 'left' | 'arrived'

interface Obstacle { x: number; y: number; w: number; h: number; label: string }

export default function ARView() {
  const { t, settings, speak, stopSpeaking, isSpeaking, toast } = useApp()
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const overlayRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const animRef = useRef<number>(0)
  const detectionRef = useRef<number>(0)

  const [cameraOn, setCameraOn] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [navStep, setNavStep] = useState<NavStep>('idle')
  const [direction, setDirection] = useState<Direction>('forward')
  const [obstacles, setObstacles] = useState<Obstacle[]>([])
  const [obstacleAlert, setObstacleAlert] = useState(false)
  const [currentLocation, setCurrentLocation] = useState('')
  const [destination, setDestination] = useState('')
  const [pathSteps, setPathSteps] = useState<string[]>([])
  const [currentStepIdx, setCurrentStepIdx] = useState(0)
  const [distanceLeft, setDistanceLeft] = useState(0)
  const [voiceListening, setVoiceListening] = useState(false)
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment')
  const [showQRScanner, setShowQRScanner] = useState(false)
  const [showDestPicker, setShowDestPicker] = useState(false)

  const buildings = getBuildings()
  const building = buildings[0]
  const floor = building?.floors[0]
  const points = floor?.points || []

  const startCamera = useCallback(async () => {
    try {
      setCameraError('')
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
        setCameraOn(true)
        speak(t('startNavigation'))
      }
    } catch (err) {
      setCameraError(t('cameraPermission'))
      toast(t('cameraPermission'), 'error')
    }
  }, [facingMode])

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
    setCameraOn(false)
    cancelAnimationFrame(animRef.current)
    clearInterval(detectionRef.current)
  }, [])

  const switchCamera = useCallback(async () => {
    stopCamera()
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment')
  }, [stopCamera])

  useEffect(() => {
    if (facingMode && !cameraOn) return
    if (cameraOn) { stopCamera(); setTimeout(startCamera, 300) }
  }, [facingMode])

  useEffect(() => {
    if (!cameraOn) return
    const detectObstacles = () => {
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!video || !canvas || video.readyState < 2) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      canvas.width = video.videoWidth || 640
      canvas.height = video.videoHeight || 480
      ctx.drawImage(video, 0, 0)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const detected = simulateObstacleDetection(imageData, canvas.width, canvas.height)
      setObstacles(detected)
      if (detected.length > 0) {
        setObstacleAlert(true)
        speak(t('obstacleDetected'))
        if (settings.vibration && navigator.vibrate) navigator.vibrate([200, 100, 200])
        setTimeout(() => setObstacleAlert(false), 3000)
      }
    }
    detectionRef.current = window.setInterval(detectObstacles, 2000)
    return () => clearInterval(detectionRef.current)
  }, [cameraOn, settings.vibration])

  useEffect(() => {
    if (!cameraOn || navStep !== 'navigating') return
    const dirs: Direction[] = ['forward', 'right', 'left', 'forward', 'forward']
    let idx = 0
    const interval = setInterval(() => {
      const d = dirs[idx % dirs.length]
      setDirection(d)
      const msgs: Record<Direction, string> = {
        forward: t('goForward'),
        right: t('turnRight'),
        left: t('turnLeft'),
        arrived: t('youArrived')
      }
      speak(msgs[d])
      setDistanceLeft(prev => Math.max(0, prev - Math.floor(Math.random() * 5 + 3)))
      idx++
      if (distanceLeft <= 0) {
        setDirection('arrived')
        setNavStep('arrived')
        speak(t('youArrived'))
        toast(t('youArrived'), 'success')
        incrementNavigation()
        clearInterval(interval)
      }
    }, 4000)
    return () => clearInterval(interval)
  }, [cameraOn, navStep, distanceLeft])

  useEffect(() => {
    if (!cameraOn || !overlayRef.current || !videoRef.current) return
    const drawOverlay = () => {
      const overlay = overlayRef.current!
      const video = videoRef.current!
      overlay.width = video.clientWidth || 400
      overlay.height = video.clientHeight || 300
      const ctx = overlay.getContext('2d')!
      ctx.clearRect(0, 0, overlay.width, overlay.height)
      obstacles.forEach(obs => {
        const scaleX = overlay.width / (video.videoWidth || 640)
        const scaleY = overlay.height / (video.videoHeight || 480)
        ctx.strokeStyle = '#ef4444'
        ctx.lineWidth = 3
        ctx.strokeRect(obs.x * scaleX, obs.y * scaleY, obs.w * scaleX, obs.h * scaleY)
        ctx.fillStyle = 'rgba(239,68,68,0.2)'
        ctx.fillRect(obs.x * scaleX, obs.y * scaleY, obs.w * scaleX, obs.h * scaleY)
        ctx.fillStyle = '#ef4444'
        ctx.font = 'bold 14px Cairo, sans-serif'
        ctx.fillText('⚠ ' + obs.label, obs.x * scaleX, obs.y * scaleY - 8)
      })
      if (navStep === 'navigating') {
        const cx = overlay.width / 2
        const cy = overlay.height / 2
        ctx.strokeStyle = 'rgba(99,102,241,0.6)'
        ctx.lineWidth = 2
        ctx.setLineDash([10, 5])
        ctx.beginPath()
        ctx.moveTo(cx, overlay.height - 40)
        ctx.lineTo(cx, cy)
        ctx.stroke()
        ctx.setLineDash([])
        const pulse = Math.sin(Date.now() / 500) * 0.2 + 0.8
        ctx.fillStyle = `rgba(99,102,241,${pulse})`
        ctx.beginPath()
        ctx.arc(cx, cy, 12, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'white'
        ctx.font = 'bold 14px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(direction === 'right' ? '→' : direction === 'left' ? '←' : '↑', cx, cy)
      }
      animRef.current = requestAnimationFrame(drawOverlay)
    }
    animRef.current = requestAnimationFrame(drawOverlay)
    return () => cancelAnimationFrame(animRef.current)
  }, [cameraOn, obstacles, navStep, direction])

  const startVoiceControl = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) { toast('التحكم الصوتي غير مدعوم في هذا المتصفح', 'error'); return }
    const recognition = new SR()
    recognition.lang = settings.lang === 'ar' ? 'ar-SA' : 'en-US'
    recognition.continuous = false
    recognition.interimResults = false
    setVoiceListening(true)
    recognition.onresult = (e: any) => {
      const cmd = e.results[0][0].transcript.toLowerCase()
      if (cmd.includes('مصعد') || cmd.includes('elevator')) { setDestination('elevator-1'); startNavigation('elevator-1') }
      else if (cmd.includes('مدخل') || cmd.includes('entrance')) { setDestination('entrance-1'); startNavigation('entrance-1') }
      else if (cmd.includes('دورة') || cmd.includes('toilet')) { setDestination('toilet-1'); startNavigation('toilet-1') }
      setVoiceListening(false)
    }
    recognition.onerror = () => setVoiceListening(false)
    recognition.onend = () => setVoiceListening(false)
    recognition.start()
  }

  const startNavigation = (destId: string) => {
    const dest = points.find(p => p.id === destId)
    if (!dest) return
    setDestination(destId)
    const path = findShortestPath(points, floor?.paths || [], currentLocation || points[0]?.id, destId)
    setPathSteps(path)
    setCurrentStepIdx(0)
    setDistanceLeft(Math.floor(Math.random() * 30 + 20))
    setNavStep('navigating')
    setShowDestPicker(false)
    speak(`${t('navigationStarted')}. ${t('destination')}: ${dest.name}`)
    toast(t('navigationStarted'), 'success')
  }

  const handleQRScan = (qrData: string) => {
    const point = points.find(p => p.qrCode === qrData)
    if (point) {
      setCurrentLocation(point.id)
      setShowQRScanner(false)
      speak(`${t('currentLocation')}: ${point.name}`)
      toast(`${t('currentLocation')}: ${point.name}`, 'success')
      setNavStep('idle')
    }
  }

  const directionConfig = {
    forward: { icon: ArrowUp, color: 'var(--primary)', label: t('goForward') },
    right: { icon: ArrowRight, color: 'var(--warning)', label: t('turnRight') },
    left: { icon: ArrowLeft, color: 'var(--secondary)', label: t('turnLeft') },
    arrived: { icon: CheckCircle, color: 'var(--accent)', label: t('youArrived') },
  }

  const currentDir = directionConfig[direction]
  const DirIcon = currentDir.icon

  return (
    <div style={{ height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', background: 'var(--bg-dark)', position: 'relative', overflow: 'hidden' }}>

      {/* Camera View */}
      <div style={{ flex: 1, position: 'relative', background: '#000', overflow: 'hidden' }}>
        {cameraOn ? (
          <>
            <video ref={videoRef} style={{ width: '100%', height: '100%', objectFit: 'cover' }} playsInline muted autoPlay />
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            <canvas ref={overlayRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />

            {/* AR HUD Top */}
            <div style={{ position: 'absolute', top: 16, right: 16, left: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div className="glass" style={{ padding: '8px 14px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', animation: 'pulseSlow 1s infinite' }} />
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>LIVE AR</span>
              </div>
              {obstacleAlert && (
                <div className="glass" style={{ padding: '8px 14px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(239,68,68,0.3)', border: '1px solid var(--danger)' }}>
                  <AlertTriangle size={16} color="#ef4444" />
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fca5a5' }}>{t('obstacleAlert')}</span>
                </div>
              )}
              {currentLocation && (
                <div className="glass" style={{ padding: '8px 14px', borderRadius: 12 }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t('currentLocation')}: </span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent)' }}>
                    {points.find(p => p.id === currentLocation)?.name}
                  </span>
                </div>
              )}
            </div>

            {/* Direction Indicator */}
            {navStep === 'navigating' && (
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, pointerEvents: 'none' }}>
                <div className="animate-glow" style={{ width: 80, height: 80, borderRadius: '50%', background: `${currentDir.color}cc`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 40px ${currentDir.color}` }}>
                  <DirIcon size={40} color="white" />
                </div>
                <div className="glass" style={{ padding: '8px 20px', borderRadius: 20, textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: currentDir.color }}>{currentDir.label}</div>
                  {distanceLeft > 0 && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{distanceLeft} {t('meters')}</div>}
                </div>
              </div>
            )}

            {/* Camera Controls */}
            <div style={{ position: 'absolute', bottom: 16, right: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-ghost btn-icon-lg glass" onClick={switchCamera} title={t('switchCamera')}>
                <SwitchCamera size={20} />
              </button>
              <button className={`btn btn-icon-lg glass ${voiceListening ? 'btn-success' : ''}`} onClick={startVoiceControl} title={t('voiceControl')}>
                {voiceListening ? <Mic size={20} color="white" /> : <MicOff size={20} />}
              </button>
              <button className={`btn btn-icon-lg glass ${isSpeaking ? 'btn-primary' : ''}`} onClick={isSpeaking ? stopSpeaking : () => speak(currentDir.label)}>
                {isSpeaking ? <Volume2 size={20} color="white" /> : <VolumeX size={20} />}
              </button>
            </div>

            {/* Voice Wave */}
            {voiceListening && (
              <div style={{ position: 'absolute', bottom: 80, left: '50%', transform: 'translateX(-50%)' }}>
                <div className="glass" style={{ padding: '12px 20px', borderRadius: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <div className="voice-wave">
                    {[1,2,3,4,5].map(i => <span key={i} style={{ height: `${8 + i * 6}px` }} />)}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent)' }}>{t('listening')}</span>
                </div>
              </div>
            )}

          </>
        ) : (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, padding: 32 }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px dashed var(--border)' }}>
              <CameraOff size={36} color="var(--text-muted)" />
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 8 }}>{t('cameraOff')}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{cameraError || t('cameraPermission')}</div>
            </div>
            <button className="btn btn-primary btn-lg" onClick={startCamera}>
              <Camera size={20} />
              {t('allow')}
            </button>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="glass" style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
        {navStep === 'idle' && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" style={{ flex: 1, minWidth: 120 }} onClick={() => setShowQRScanner(true)}>
              <QrCode size={18} />
              {t('scanQR')}
            </button>
            <button className="btn btn-primary" style={{ flex: 1, minWidth: 120 }} onClick={() => setShowDestPicker(true)} disabled={!cameraOn}>
              <Navigation size={18} />
              {t('chooseDestination')}
            </button>
            {!cameraOn && (
              <button className="btn btn-success" style={{ flex: 1, minWidth: 120 }} onClick={startCamera}>
                <Camera size={18} />
                {t('camera')}
              </button>
            )}
          </div>
        )}
        {navStep === 'navigating' && (
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                {t('destination')}: <strong style={{ color: 'var(--text-primary)' }}>{points.find(p => p.id === destination)?.name}</strong>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${Math.max(5, 100 - (distanceLeft / 50) * 100)}%` }} />
              </div>
            </div>
            <button className="btn btn-danger" onClick={() => { setNavStep('idle'); stopSpeaking() }}>
              إيقاف
            </button>
          </div>
        )}
        {navStep === 'arrived' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center' }}>
            <CheckCircle size={24} color="var(--accent)" />
            <span style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '1.1rem' }}>{t('youArrived')}</span>
            <button className="btn btn-outline" onClick={() => setNavStep('idle')}>
              {t('startNavigation')} مجدداً
            </button>
          </div>
        )}
      </div>

      {/* QR Scanner Modal */}
      {showQRScanner && (
        <div className="modal-overlay" onClick={() => setShowQRScanner(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: 8 }}>{t('scanQR')}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 24 }}>{t('scanQRDesc')}</p>
            <div className="qr-scanner-box" style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid var(--border)' }}>
              <div className="qr-scan-line" />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <QrCode size={60} color="var(--text-muted)" />
              </div>
            </div>
            <div style={{ marginTop: 24 }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 12 }}>أو اختر نقطة يدوياً:</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {points.map(p => (
                  <button key={p.id} className="btn btn-ghost" style={{ fontSize: '0.8rem', padding: '8px 12px' }} onClick={() => handleQRScan(p.qrCode || '')}>
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn btn-outline" style={{ width: '100%', marginTop: 16 }} onClick={() => setShowQRScanner(false)}>
              {t('cancel')}
            </button>
          </div>
        </div>
      )}

      {/* Destination Picker Modal */}
      {showDestPicker && (
        <div className="modal-overlay" onClick={() => setShowDestPicker(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: 16 }}>{t('chooseDestination')}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 300, overflowY: 'auto' }}>
              {points.map(p => {
                const typeColors: Record<string, string> = { elevator: 'var(--primary)', ramp: 'var(--accent)', toilet: 'var(--secondary)', entrance: 'var(--warning)', exit: 'var(--danger)', parking: 'var(--text-muted)', reception: 'var(--primary-light)', other: 'var(--text-muted)' }
                return (
                  <button key={p.id} className="btn btn-ghost" style={{ justifyContent: 'flex-start', gap: 12, padding: '12px 16px' }} onClick={() => startNavigation(p.id)}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: `${typeColors[p.type]}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Navigation size={16} color={typeColors[p.type]} />
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      {p.description && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.description}</div>}
                    </div>
                    {p.accessible && <div className="badge badge-success" style={{ marginRight: 'auto' }}>مهيأ</div>}
                  </button>
                )
              })}
            </div>
            <button className="btn btn-outline" style={{ width: '100%', marginTop: 16 }} onClick={() => setShowDestPicker(false)}>
              {t('cancel')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function simulateObstacleDetection(imageData: ImageData, width: number, height: number): Obstacle[] {
  const obstacles: Obstacle[] = []
  const data = imageData.data
  const sampleStep = 20
  let darkRegions = 0
  for (let y = height * 0.4; y < height * 0.8; y += sampleStep) {
    for (let x = width * 0.2; x < width * 0.8; x += sampleStep) {
      const idx = (Math.floor(y) * width + Math.floor(x)) * 4
      const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3
      if (brightness < 60) darkRegions++
    }
  }
  if (darkRegions > 15) {
    obstacles.push({ x: width * 0.3, y: height * 0.4, w: width * 0.4, h: height * 0.3, label: 'عائق محتمل' })
  }
  return obstacles
}
