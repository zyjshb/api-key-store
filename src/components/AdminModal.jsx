import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

export default function AdminModal({ title, onClose, children, width }) {
  return createPortal(
    <>
      <div className="admin-modal-backdrop" onClick={onClose} />
      <div className="admin-modal" style={width ? { maxWidth: width } : undefined}>
        {title && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>{title}</h2>
            <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={18} /></button>
          </div>
        )}
        {children}
      </div>
    </>,
    document.body
  )
}
