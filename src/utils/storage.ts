export interface Building {
  id: string
  name: string
  description: string
  floors: Floor[]
  createdAt: number
}

export interface Floor {
  id: string
  name: string
  level: number
  points: Point[]
  paths: Path[]
}

export interface Point {
  id: string
  name: string
  type: 'elevator' | 'ramp' | 'toilet' | 'entrance' | 'exit' | 'parking' | 'reception' | 'other'
  x: number
  y: number
  qrCode?: string
  accessible: boolean
  description?: string
}

export interface Path {
  id: string
  from: string
  to: string
  accessible: boolean
  distance: number
  type: 'normal' | 'ramp' | 'elevator'
}

export interface AppSettings {
  lang: 'ar' | 'en'
  mode: 'visual' | 'motor' | 'both'
  voiceEnabled: boolean
  highContrast: boolean
  largeText: boolean
  vibration: boolean
  selectedBuilding?: string
  selectedFloor?: string
}

const BUILDINGS_KEY = 'accessibility_buildings'
const SETTINGS_KEY = 'accessibility_settings'
const STATS_KEY = 'accessibility_stats'

export function getBuildings(): Building[] {
  try {
    const data = localStorage.getItem(BUILDINGS_KEY)
    if (!data) return getDefaultBuildings()
    return JSON.parse(data)
  } catch {
    return getDefaultBuildings()
  }
}

export function saveBuildings(buildings: Building[]): void {
  localStorage.setItem(BUILDINGS_KEY, JSON.stringify(buildings))
}

export function getSettings(): AppSettings {
  try {
    const data = localStorage.getItem(SETTINGS_KEY)
    if (!data) return getDefaultSettings()
    return { ...getDefaultSettings(), ...JSON.parse(data) }
  } catch {
    return getDefaultSettings()
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export function getStats() {
  try {
    const data = localStorage.getItem(STATS_KEY)
    if (!data) return { totalNavigations: 0, totalUsers: 1 }
    return JSON.parse(data)
  } catch {
    return { totalNavigations: 0, totalUsers: 1 }
  }
}

export function incrementNavigation() {
  const stats = getStats()
  stats.totalNavigations += 1
  localStorage.setItem(STATS_KEY, JSON.stringify(stats))
}

function getDefaultSettings(): AppSettings {
  return {
    lang: 'ar',
    mode: 'both',
    voiceEnabled: true,
    highContrast: false,
    largeText: false,
    vibration: true,
  }
}

function getDefaultBuildings(): Building[] {
  return [
    {
      id: 'building-1',
      name: 'المبنى الرئيسي',
      description: 'المبنى الإداري الرئيسي',
      createdAt: Date.now(),
      floors: [
        {
          id: 'floor-0',
          name: 'الطابق الأرضي',
          level: 0,
          paths: [
            { id: 'p1', from: 'entrance-1', to: 'elevator-1', accessible: true, distance: 15, type: 'normal' },
            { id: 'p2', from: 'entrance-1', to: 'reception-1', accessible: true, distance: 10, type: 'normal' },
            { id: 'p3', from: 'reception-1', to: 'toilet-1', accessible: true, distance: 8, type: 'normal' },
            { id: 'p4', from: 'elevator-1', to: 'ramp-1', accessible: true, distance: 5, type: 'ramp' },
          ],
          points: [
            { id: 'entrance-1', name: 'المدخل الرئيسي', type: 'entrance', x: 50, y: 90, accessible: true, qrCode: 'QR-B1-F0-ENTRANCE', description: 'المدخل الرئيسي للمبنى' },
            { id: 'elevator-1', name: 'المصعد', type: 'elevator', x: 80, y: 50, accessible: true, qrCode: 'QR-B1-F0-ELEVATOR', description: 'مصعد يصل جميع الطوابق' },
            { id: 'ramp-1', name: 'المنحدر', type: 'ramp', x: 20, y: 50, accessible: true, qrCode: 'QR-B1-F0-RAMP', description: 'منحدر للطابق الأول' },
            { id: 'reception-1', name: 'الاستقبال', type: 'reception', x: 50, y: 60, accessible: true, qrCode: 'QR-B1-F0-RECEPTION', description: 'مكتب الاستقبال والمعلومات' },
            { id: 'toilet-1', name: 'دورة مياه مهيأة', type: 'toilet', x: 15, y: 75, accessible: true, qrCode: 'QR-B1-F0-TOILET', description: 'دورة مياه مهيأة لذوي الإعاقة' },
            { id: 'parking-1', name: 'موقف السيارات', type: 'parking', x: 50, y: 98, accessible: true, qrCode: 'QR-B1-F0-PARKING', description: 'موقف سيارات مع أماكن مخصصة' },
          ]
        },
        {
          id: 'floor-1',
          name: 'الطابق الأول',
          level: 1,
          paths: [
            { id: 'p5', from: 'elevator-2', to: 'office-1', accessible: true, distance: 12, type: 'normal' },
            { id: 'p6', from: 'elevator-2', to: 'toilet-2', accessible: true, distance: 8, type: 'normal' },
          ],
          points: [
            { id: 'elevator-2', name: 'المصعد', type: 'elevator', x: 80, y: 50, accessible: true, qrCode: 'QR-B1-F1-ELEVATOR', description: 'مصعد الطابق الأول' },
            { id: 'office-1', name: 'مكاتب الإدارة', type: 'other', x: 30, y: 40, accessible: true, qrCode: 'QR-B1-F1-OFFICE', description: 'مكاتب الإدارة والموارد البشرية' },
            { id: 'toilet-2', name: 'دورة مياه مهيأة', type: 'toilet', x: 15, y: 70, accessible: true, qrCode: 'QR-B1-F1-TOILET', description: 'دورة مياه مهيأة' },
          ]
        }
      ]
    }
  ]
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36)
}

export function findShortestPath(points: Point[], paths: Path[], fromId: string, toId: string): string[] {
  const graph: Record<string, { to: string; dist: number }[]> = {}
  for (const p of points) graph[p.id] = []
  for (const path of paths) {
    if (path.accessible) {
      graph[path.from]?.push({ to: path.to, dist: path.distance })
      graph[path.to]?.push({ to: path.from, dist: path.distance })
    }
  }
  const dist: Record<string, number> = {}
  const prev: Record<string, string | null> = {}
  const visited = new Set<string>()
  for (const p of points) { dist[p.id] = Infinity; prev[p.id] = null }
  dist[fromId] = 0
  const queue = [...points.map(p => p.id)]
  while (queue.length > 0) {
    queue.sort((a, b) => dist[a] - dist[b])
    const u = queue.shift()!
    if (u === toId) break
    visited.add(u)
    for (const { to, dist: d } of (graph[u] || [])) {
      if (!visited.has(to) && dist[u] + d < dist[to]) {
        dist[to] = dist[u] + d
        prev[to] = u
      }
    }
  }
  const path: string[] = []
  let cur: string | null = toId
  while (cur) { path.unshift(cur); cur = prev[cur] }
  return path[0] === fromId ? path : []
}
