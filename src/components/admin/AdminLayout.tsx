import type { ReactNode } from 'react'
import { BrandMark } from '../SiteHeader'

export type AdminSection =
  | 'overview'
  | 'library'
  | 'create'
  | 'pending'
  | 'approved'
  | 'archived'
  | 'settings'

const navigation: { id: AdminSection; label: string; icon: string; href: string }[] =
  [
    { id: 'overview', label: 'Overview', icon: '⌂', href: '#admin/overview' },
    { id: 'library', label: 'Game Library', icon: '▤', href: '#admin/library' },
    { id: 'create', label: 'Create a Game', icon: '+', href: '#admin/create' },
    { id: 'pending', label: 'Pending Review', icon: '◷', href: '#admin/pending' },
    { id: 'approved', label: 'Approved Games', icon: '✓', href: '#admin/approved' },
    { id: 'archived', label: 'Archived Games', icon: '↗', href: '#admin/archived' },
    { id: 'settings', label: 'Settings', icon: '⚙', href: '#admin/settings' },
  ]

export default function AdminLayout({
  activeSection,
  storageError,
  children,
}: {
  activeSection: AdminSection
  storageError: string | null
  children: ReactNode
}) {
  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="#admin/overview">
          <BrandMark />
          <span>
            Playful Pathways
            <small>Administrator</small>
          </span>
        </a>
        <nav aria-label="Administrator navigation" className="admin-nav">
          {navigation.map((item) => (
            <a
              aria-current={item.id === activeSection ? 'page' : undefined}
              className={`admin-nav-link${item.id === activeSection ? ' admin-nav-link-active' : ''}`}
              href={item.href}
              key={item.id}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="admin-sidebar-note">
          <span aria-hidden="true">✦</span>
          <p>One library, thoughtfully curated.</p>
        </div>
      </aside>

      <div className="admin-content">
        <div className="admin-prototype-banner" role="note">
          <strong>Library manager</strong>
          <span>
            “Approved” means shown in the library, not clinically reviewed.
            Edits stay in this browser and aren’t protected by the server yet.
          </span>
        </div>
        {storageError && (
          <div className="admin-storage-error" role="alert">
            {storageError}
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
