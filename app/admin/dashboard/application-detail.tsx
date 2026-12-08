'use client'

import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import type { NexwikApplicationSummary } from '@/lib/nexwik-admin-data'
import styles from './dashboard.module.css'
import { DocumentsPanel } from './documents-panel'

const tabs = ['Overview', 'Documents', 'People & checks', 'Commercials', 'Agreement', 'Activity'] as const
type Tab = typeof tabs[number]

export function ApplicationDetail({ application, onBack }: { application: NexwikApplicationSummary; onBack: () => void }) {
  const [tab, setTab] = useState<Tab>('Overview')
  const title = application.companyName || 'Unnamed merchant'
  const initial = title.trim().slice(0, 2).toUpperCase()
  return <div className={styles.detailPage}>
    <button type="button" className={styles.backLink} onClick={onBack}><ArrowLeft size={15} /> Back to dashboard</button>
    <header className={styles.detailHeader}>
      <div className={styles.avatar} aria-hidden="true">{initial}</div>
      <div><h1>{title}</h1><p>{[application.id, application.companyType, application.email].filter(Boolean).join(' · ')}</p></div>
    </header>
    <ol className={styles.progress} aria-label="Review progress">{['Gov checks', 'Documents', 'Commercials', 'Approve', 'e-Stamp', 'eSign'].map((step, index) => <li key={step}><span>{index + 1}</span><div><strong>{step}</strong><small>{step === 'Documents' && application.source === 'current' ? 'View only' : 'Not connected'}</small></div></li>)}</ol>
    <div className={styles.detailTabs} aria-label="Application sections">{tabs.map((item) => <button type="button" key={item} className={tab === item ? styles.selectedTab : ''} aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}</div>
    <div className={styles.detailGrid}>
      <div>
        {tab === 'Overview' && <><section className={styles.panel}><h2>Needs your attention</h2><p>Review actions are not connected to this project yet.</p></section><section className={`${styles.panel} ${styles.detailSection}`}><h2>Key details</h2><dl className={styles.detailsList}><div><dt>Application ID</dt><dd>{application.id || '—'}</dd></div><div><dt>Business type</dt><dd>{application.companyType || '—'}</dd></div><div><dt>Contact email</dt><dd>{application.email || '—'}</dd></div><div><dt>Status</dt><dd>{application.status || (application.currentStep !== null ? `Step ${application.currentStep}` : 'Unavailable')}</dd></div></dl></section></>}
        {tab === 'Documents' && (application.source === 'current' && application.id ? <DocumentsPanel applicationId={application.id} /> : <section className={styles.panel}><h2>Documents</h2><p>Documents for legacy applications are not connected to this view.</p></section>)}
        {tab === 'People & checks' && <section className={styles.panel}><h2>People &amp; checks</h2><p>People and government verification results are not connected to this view yet.</p></section>}
        {tab === 'Commercials' && <section className={styles.panel}><h2>Commercials</h2><p>Commercial terms and approvals are not connected to this view yet.</p></section>}
        {tab === 'Agreement' && <section className={styles.panel}><h2>Agreement</h2><p>Agreement generation, e-Stamp and eSign are not configured. No agreement can be generated or signed from this page.</p></section>}
        {tab === 'Activity' && <section className={styles.panel}><h2>Activity</h2><p>Application activity history is not connected to this view yet.</p></section>}
      </div>
      <aside className={styles.detailAside}><section className={styles.panel}><h2>Review status</h2><p>Document and verification status is unavailable.</p></section><section className={styles.panel}><h2>Merchant email</h2><p>Messaging and reminders are not connected yet.</p></section><section className={styles.panel}><h2>Declarations cross-check</h2><p>Signed declaration comparisons are not connected yet.</p></section></aside>
    </div>
  </div>
}
