import { useState, useEffect, useRef } from 'react'
import { api } from '../../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Save, Upload } from 'lucide-react'
import './admin.css'

function handleFile(key, setSettings) {
  const input = document.createElement('input')
  input.type = 'file'; input.accept = 'image/*'
  input.onchange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setSettings(s => ({ ...s, [key]: ev.target.result }))
    reader.readAsDataURL(file)
  }
  input.click()
}

export default function AdminSettings() {
  const [settings, setSettings] = useState({})
  const [saved, setSaved] = useState(false)
  const ref = useRef(null)

  useEffect(() => { api.admin.settings.get().then(setSettings).catch(console.error) }, [])

  useGSAP(() => { gsap.from('.admin-settings > *', { y: 20, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' }) }, { scope: ref })

  function set(k, v) { setSettings(s => ({ ...s, [k]: v })) }
  async function handleSave() { await api.admin.settings.update(settings); setSaved(true); setTimeout(() => setSaved(false), 2000) }

  const qrSettings = [
    { key: 'wechat_qr', label: '微信收款码' },
    { key: 'alipay_qr', label: '支付宝收款码' },
    { key: 'paypal_qr', label: 'PayPal 收款链接/图片' },
  ]

  return (
    <div className="admin-settings" ref={ref}>
      <div className="admin-page-header">
        <div><h1>站点设置</h1><p>管理商城基础配置</p></div>
        <button className="btn btn-primary" onClick={handleSave}><Save size={16} /> {saved ? '已保存' : '保存设置'}</button>
      </div>

      <div className="admin-card">
        <h3>通用设置</h3>
        <div className="admin-form-grid">
          <div className="admin-form-group"><label>网站名称</label><input value={settings.site_name || ''} onChange={e => set('site_name', e.target.value)} /></div>
          <div className="admin-form-group"><label>联系邮箱</label><input value={settings.contact_email || ''} onChange={e => set('contact_email', e.target.value)} /></div>
        </div>
        <div className="admin-form-group"><label>网站描述</label><textarea rows={3} value={settings.site_description || ''} onChange={e => set('site_description', e.target.value)} /></div>
      </div>

      <div className="admin-card">
        <h3>收款二维码</h3>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginBottom: 16 }}>用户充值时显示的收款码——可以粘贴图片URL或直接上传图片</p>
        {qrSettings.map(({ key, label }) => (
          <div key={key} className="admin-form-group">
            <label>{label}</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input style={{ flex: 1 }} value={settings[key] || ''} onChange={e => set(key, e.target.value)} placeholder="粘贴图片URL 或点击右侧上传" />
              <button type="button" className="btn btn-ghost" onClick={() => handleFile(key, setSettings)} title="上传图片"><Upload size={16} /> 上传</button>
            </div>
            {settings[key] && settings[key].startsWith('data:') && (
              <img src={settings[key]} alt={label} style={{ width: 100, height: 100, objectFit: 'contain', background: '#fff', borderRadius: 8, padding: 4, marginTop: 8 }} />
            )}
          </div>
        ))}
      </div>

      <div className="admin-card">
        <h3>注册与维护</h3>
        <div className="admin-form-grid">
          <div className="admin-form-group"><label>开放注册</label>
            <select value={settings.registration_open || 'true'} onChange={e => set('registration_open', e.target.value)}><option value="true">开启</option><option value="false">关闭</option></select></div>
          <div className="admin-form-group"><label>维护模式</label>
            <select value={settings.maintenance_mode || 'false'} onChange={e => set('maintenance_mode', e.target.value)}><option value="false">关闭</option><option value="true">开启</option></select></div>
        </div>
      </div>
    </div>
  )
}
