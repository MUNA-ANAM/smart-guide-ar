import { CheckCircle, XCircle, Info } from 'lucide-react'
import { useApp } from '../contexts/AppContext'

export default function Toast() {
  const { toastMsg } = useApp()
  if (!toastMsg) return null
  const icons = { success: CheckCircle, error: XCircle, info: Info }
  const Icon = icons[toastMsg.type as keyof typeof icons] || Info
  return (
    <div className={`toast toast-${toastMsg.type}`}>
      <Icon size={20} />
      <span>{toastMsg.msg}</span>
    </div>
  )
}
