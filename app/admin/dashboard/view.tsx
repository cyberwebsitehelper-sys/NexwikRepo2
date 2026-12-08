'use client'

import { useState } from 'react'
import { ChevronRight, Columns3, Landmark, LayoutGrid, ListChecks, LogOut, Mail, Search, Sun } from 'lucide-react'
import type { MerchantAccountSummary, NexwikApplicationSummary } from '@/lib/nexwik-admin-data'
import { SignOutButton } from '../admin-auth-form'
import { AdminTools } from './tools'
import { ApplicationDetail } from './application-detail'
import styles from './dashboard.module.css'

type View = 'dashboard' | 'bank-changes' | 'enquiries' | 'statement-splitter' | 'pending-recon' | 'bank-consolidator'

const overview = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'bank-changes', label: 'Bank changes', icon: Landmark },
  { id: 'enquiries', label: 'Enquiries', icon: Mail },
] as const
const tools = [
  { id: 'statement-splitter', label: 'Statement Splitter', icon: Columns3 },
  { id: 'pending-recon', label: 'Pending Recon', icon: ListChecks },
  { id: 'bank-consolidator', label: 'Bank Consolidator', icon: Landmark },
] as const

function Sidebar({ view, email, toggleTheme }: { view: View; email: string; toggleTheme: () => void }) {
  return <aside className={styles.sidebar} aria-label="Admin menu">
    <a className={styles.brand} href="/admin/dashboard"><img src="/img/nexwik-mark-clear.png" alt="" width="38" height="38" /><strong>Nexwik</strong><span>ADMIN</span></a>
    <nav aria-label="Admin navigation">
      <p className={styles.caption}>OVERVIEW</p>
      {overview.map(({ id, label, icon: Icon }) => <a key={id} className={view === id ? styles.active : ''} href={id === 'dashboard' ? '/admin/dashboard' : `/admin/dashboard?view=${id}`} aria-current={view === id ? 'page' : undefined}><Icon size={17} />{label}</a>)}
      <p className={styles.caption}>TOOLS</p>
      {tools.map(({ id, label, icon: Icon }) => <a key={id} className={view === id ? styles.active : ''} href={`/admin/dashboard?view=${id}`} aria-current={view === id ? 'page' : undefined}><Icon size={17} />{label}</a>)}
    </nav>
    <div className={styles.sideFoot}><button className={styles.themeButton} type="button" onClick={toggleTheme}><Sun size={17} />Theme</button><div className={styles.signOut}><LogOut size={17} /><SignOutButton /></div><p className={styles.account}>{email}</p></div>
  </aside>
}

function Dashboard({ applications, accounts, errors, bankChanges, initialFilter }: { applications: NexwikApplicationSummary[]; accounts: MerchantAccountSummary[]; errors: string[]; bankChanges: boolean; initialFilter?: string }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(() => ['Needs review', 'Waiting for merchant', 'Signing', 'Signed', 'In progress', 'All'].includes(initialFilter || '') ? initialFilter! : 'All')
  const [selected, setSelected] = useState<NexwikApplicationSummary | null>(null)
  const query = search.toLowerCase().trim()
  const stage = (status: string) => ({ submitted: 'Needs review', draft: 'In progress' } as Record<string, string>)[status] || 'Unknown'
  const filters = ['Needs review', 'Waiting for merchant', 'Signing', 'Signed', 'In progress', 'All']
  const incomplete = errors.some((item) => item.includes('applications')) || applications.some((item) => stage(item.status) === 'Unknown')
  const count = (label: string) => label === 'All' ? applications.length : applications.filter((item) => stage(item.status) === label).length
  const displayCount = (label: string) => incomplete || !['All', 'Needs review', 'In progress'].includes(label) ? '—' : count(label)
  const results = applications.filter((item) => (filter === 'All' || stage(item.status) === filter) && [item.companyName, item.email, item.id, item.companyType].some((value) => value.toLowerCase().includes(query)))
  const accountResults = accounts.filter((item) => [item.name, item.email, item.entityType].some((value) => value.toLowerCase().includes(query)))
  const date = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
  const cards = [{ label: 'Needs review', detail: 'Review queue' }, { label: 'Waiting for merchant', detail: 'Updating their documents' }, { label: 'Signing', detail: 'e-Stamp and eSign' }]
  if (selected && !bankChanges) return <ApplicationDetail application={selected} onBack={() => setSelected(null)} />
  return <div className={styles.dashboardGrid}>
    <div className={styles.primary}>
      <div className={styles.topbar}><label className={styles.search}><Search size={18} /><span className="sr-only">Search merchant applications</span><input type="search" placeholder="Search merchant, application ID or email..." value={search} onChange={(event) => setSearch(event.target.value)} /></label><a className={styles.primaryButton} href="/onboarding">+ Onboard a merchant</a></div>
      <header className={styles.hero}><p>{date}</p><h1>{incomplete ? 'Merchant onboarding' : count('Needs review') === 0 ? 'You’re all caught up' : `${count('Needs review')} ${count('Needs review') === 1 ? 'application needs' : 'applications need'} review`}</h1><span>{incomplete ? 'Your applications, all in one place.' : count('Needs review') === 0 ? 'No application needs review right now.' : 'Open an application below to see its details.'}</span></header>
      <div className={styles.statusGrid}>{cards.map((card) => <button type="button" className={styles.statusCard} key={card.label} disabled={card.label !== 'Needs review'} title={card.label !== 'Needs review' ? 'This stage is not connected yet' : undefined} onClick={() => { setFilter(card.label); if (bankChanges) window.location.href = `/admin/dashboard?filter=${encodeURIComponent(card.label)}` }}><span className={styles.statusCount}>{displayCount(card.label)}</span><div><small>{card.detail}</small><strong>{card.label}</strong></div><ChevronRight size={17} /></button>)}</div>
      <section className={styles.tableCard} aria-label="Merchant applications">
        <div className={styles.tabs}>{filters.filter((label) => label !== 'All').map((label) => <button type="button" key={label} className={!bankChanges && filter === label ? styles.selectedTab : ''} disabled={['Waiting for merchant', 'Signing', 'Signed'].includes(label)} title={['Waiting for merchant', 'Signing', 'Signed'].includes(label) ? 'This stage is not connected yet' : undefined} aria-pressed={!bankChanges && filter === label} onClick={() => { setFilter(label); if (bankChanges) window.location.href = `/admin/dashboard?filter=${encodeURIComponent(label)}` }}>{label} <small>{displayCount(label)}</small></button>)}<a className={bankChanges ? styles.selectedTab : ''} href="/admin/dashboard?view=bank-changes">Bank changes <small>—</small></a><button type="button" className={!bankChanges && filter === 'All' ? styles.selectedTab : ''} aria-pressed={!bankChanges && filter === 'All'} onClick={() => { setFilter('All'); if (bankChanges) window.location.href = '/admin/dashboard' }}>All <small>{displayCount('All')}</small></button></div>
        {bankChanges ? <p className={styles.empty}>Bank change records are not connected to this dashboard yet.</p> : <div className={styles.tableWrap}><table><thead><tr><th>MERCHANT</th><th>STAGE</th><th>NEXT ACTION</th><th>FLAGS</th></tr></thead><tbody>{results.map((item, index) => <tr key={`${item.id}-${index}`}><td><button type="button" className={styles.applicationLink} onClick={() => setSelected(item)}><strong>{item.companyName || 'Unnamed merchant'}</strong><small>{[item.id, item.email].filter(Boolean).join(' · ') || 'Details unavailable'}</small></button></td><td><span className={styles.stage}>{stage(item.status)}</span></td><td>{item.status === 'submitted' ? 'Review application' : item.status === 'draft' ? 'Merchant is filling in the application' : '—'}</td><td>—</td></tr>)}</tbody></table>{results.length === 0 && <p className={styles.empty}>{search ? 'No applications match your search.' : 'No applications found in this view.'}</p>}</div>}
        {!bankChanges && <p className={styles.footnote}>Showing up to 200 applications from each connected collection. {incomplete ? 'Counts are unavailable when application sources or statuses are missing.' : 'Counts reflect the applications shown. Signing and merchant-waiting stages are not connected.'}</p>}
      </section>
      {!bankChanges && <section className={styles.tableCard} aria-label="Registered merchant accounts"><div className={styles.panelHeading}><h2>Registered merchant accounts</h2><span>{errors.includes('Merchant accounts') ? 'Unavailable' : accounts.length}</span></div><div className={styles.tableWrap}><table><thead><tr><th>NAME</th><th>EMAIL</th><th>BUSINESS TYPE</th></tr></thead><tbody>{accountResults.map((account, index) => <tr key={`${account.email}-${index}`}><td>{account.name || '—'}</td><td>{account.email || '—'}</td><td>{account.entityType || '—'}</td></tr>)}</tbody></table>{accountResults.length === 0 && <p className={styles.empty}>{query ? 'No accounts match your search.' : 'No registered merchant accounts found.'}</p>}</div><p className={styles.footnote}>Showing up to 200 accounts.</p></section>}
      {errors.length > 0 && <p className={styles.footnote} role="alert">Temporarily unavailable: {errors.join(', ')}. Please try again later.</p>}
      <p className={styles.footnote}>Accounts and applications are read-only. Review stages and bank change data are not connected yet.</p>
    </div>
    <aside className={styles.rightColumn} aria-label="Dashboard summary">
      <section className={styles.panel}><div className={styles.panelHeading}><h2>This month</h2><span>{new Intl.DateTimeFormat('en', { month: 'long' }).format(new Date())}</span></div><div className={styles.ring}><strong>—</strong><small>signed</small></div><h3>Monthly overview</h3><p>Submission and signing statistics are not connected yet.</p></section>
      <section className={styles.panel}><div className={styles.panelHeading}><h2>Waiting on merchants</h2></div><p>Merchant reminder data is not connected yet.</p></section>
      <section className={styles.panel}><div className={styles.panelHeading}><h2>Recent activity</h2></div><p>Activity history is not connected yet.</p></section>
    </aside>
  </div>
}

function Enquiries() {
  return <div className={styles.enquiries}><h1>Website enquiries</h1><p>From the “Begin Your Journey With Us” form and newsletter sign-ups on the home page.</p><section className={styles.tableCard} aria-label="Website enquiries"><div className={styles.tableWrap}><table><thead><tr><th>RECEIVED</th><th>TYPE</th><th>NAME</th><th>CONTACT</th><th>CITY</th><th>ADDRESS</th></tr></thead></table></div><p className={styles.empty}>Enquiry records are not connected to this dashboard yet.</p></section></div>
}

export function AdminDashboard({ applications, accounts, errors, email, view, initialFilter }: { applications: NexwikApplicationSummary[]; accounts: MerchantAccountSummary[]; errors: string[]; email: string; view: View; initialFilter?: string }) {
  const [light, setLight] = useState(false)
  return <div className={`${styles.shell} ${light ? styles.light : ''} font-sans`}><Sidebar view={view} email={email} toggleTheme={() => setLight((value) => !value)} /><main className={styles.main}>{view === 'dashboard' || view === 'bank-changes' ? <Dashboard applications={applications} accounts={accounts} errors={errors} bankChanges={view === 'bank-changes'} initialFilter={initialFilter} /> : view === 'enquiries' ? <Enquiries /> : <AdminTools view={view} />}</main></div>
}

export type AdminView = View
