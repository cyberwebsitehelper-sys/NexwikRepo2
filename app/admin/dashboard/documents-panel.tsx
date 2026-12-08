'use client'

import { useState } from 'react'
import { Download, FileText, RefreshCw } from 'lucide-react'
import styles from './dashboard.module.css'

type DocumentItem = { id: string; name: string; slot: string; size: number | null; uploadedAt: string | null; reviewStatus: string }

export function DocumentsPanel({ applicationId }: { applicationId: string }) {
  const [items, setItems] = useState<DocumentItem[] | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function loadDocuments() {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`/api/admin-documents/${encodeURIComponent(applicationId)}`, { cache: 'no-store' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to load documents.')
      setItems(result.documents)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load documents.')
    } finally {
      setLoading(false)
    }
  }

  return <section className={styles.panel}>
    <div className={styles.panelHeading}><h2>Documents</h2>{items && <button type="button" className={styles.documentAction} onClick={loadDocuments} disabled={loading}><RefreshCw size={15} /> Refresh</button>}</div>
    <p>View and download documents uploaded with this application. Document decisions are not connected yet.</p>
    {!items && !loading && <button type="button" className={styles.documentLoad} onClick={loadDocuments}>Load documents</button>}
    {loading && <p role="status">Loading documents…</p>}
    {error && <p role="alert">{error}</p>}
    {items && !loading && (items.length === 0 ? <p>No documents have been uploaded for this application.</p> : <ul className={styles.documentList}>{items.map((item) => <li className={styles.documentItem} key={item.id}>
      <span className={styles.documentIcon}><FileText size={19} /></span>
      <div className={styles.documentInfo}><strong>{item.name}</strong><small>{[item.slot.replace(/[-_]/g, ' '), item.size !== null ? `${(item.size / 1024 / 1024).toFixed(2)} MB` : '', item.uploadedAt ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(item.uploadedAt)) : ''].filter(Boolean).join(' · ')}</small><span className={styles.documentStatus}>{item.reviewStatus}</span></div>
      <a className={styles.documentAction} href={`/api/admin-documents/${encodeURIComponent(applicationId)}?documentId=${encodeURIComponent(item.id)}`}><Download size={16} /> Download<span className="sr-only"> {item.name}</span></a>
    </li>)}</ul>)}
  </section>
}
