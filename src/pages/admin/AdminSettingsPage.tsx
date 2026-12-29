import GameCatalogTransfer from '../../components/admin/GameCatalogTransfer'
import { ADMIN_STORAGE_KEY } from '../../hooks/useGameStore'
import type { TherapeuticGame } from '../../types/game'

export default function AdminSettingsPage({
  games,
  canExportLocalCatalog,
}: {
  games: TherapeuticGame[]
  canExportLocalCatalog: boolean
}) {
  return (
    <div className="admin-page">
      <div className="admin-page-heading pp-page-hero">
        <div>
          <p className="admin-eyebrow">Prototype configuration</p>
          <h1>Settings</h1>
          <p>Local development data and administrator dashboard boundaries.</p>
        </div>
      </div>

      <GameCatalogTransfer
        canExport={canExportLocalCatalog}
        games={games}
        storageKey={ADMIN_STORAGE_KEY}
      />

      <section className="admin-panel admin-settings-panel">
        <p className="admin-eyebrow">Storage</p>
        <h2>Browser-only game data</h2>
        <p>
          Games and status changes are stored in this browser&apos;s local
          storage. They are not sent to a server and may be cleared when browser
          data is removed.
        </p>
        <div className="admin-storage-key">
          Storage key <code>{ADMIN_STORAGE_KEY}</code>
        </div>
        <p>
          Reset to Sample Data is temporarily unavailable so the original
          browser catalog remains intact throughout the migration.
        </p>
      </section>

      <section className="admin-panel admin-settings-panel">
        <p className="admin-eyebrow">Before production</p>
        <h2>Game data is still browser-local</h2>
        <p>
          This app checks the account&apos;s Supabase profile role before showing
          administrator screens. However, the game catalog and edits are stored
          in this browser&apos;s local storage, not a protected database. This
          UI gate is not server-side authorization for game data.
        </p>
        <ul className="admin-security-list">
          <li>
            Keep the administrator role assigned only to the platform owner.
            Standard accounts cannot set their own role.
          </li>
          <li>
            Move games and approval status into Supabase before relying on
            access control; add RLS that permits game writes only for the owner.
          </li>
          <li>
            Keep invitation creation, expiry, and revocation server-enforced
            before using invitations with real clients.
          </li>
        </ul>
        <p className="admin-settings-doc-note">
          See the backend security checklist in
          <code> docs/secure-game-sharing.md</code>.
        </p>
      </section>
    </div>
  )
}
