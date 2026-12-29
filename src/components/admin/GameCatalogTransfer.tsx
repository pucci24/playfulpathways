import { useState, type ChangeEvent } from 'react'
import {
  downloadGameCatalogBackup,
  previewGameCatalogBackups,
  type CatalogBackupPreview,
} from '../../lib/gameCatalogBackup'
import type { TherapeuticGame } from '../../types/game'

export default function GameCatalogTransfer({
  games,
  storageKey,
  canExport,
}: {
  games: TherapeuticGame[]
  storageKey: string
  canExport: boolean
}) {
  const [preview, setPreview] = useState<CatalogBackupPreview | null>(null)
  const [loading, setLoading] = useState(false)
  const [fileError, setFileError] = useState('')

  const exportCatalog = () => {
    downloadGameCatalogBackup(games, storageKey)
  }

  const inspectFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? [])
    setPreview(null)
    setFileError('')
    if (files.length === 0) return

    setLoading(true)
    try {
      setPreview(await previewGameCatalogBackups(files, games))
    } catch (error) {
      setFileError(
        error instanceof Error
          ? error.message
          : 'Could not inspect the selected backup files.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="admin-panel admin-settings-panel catalog-transfer-panel">
      <p className="admin-eyebrow">Data protection</p>
      <h2>Export or review a game catalog backup</h2>
      <p>
        Export downloads the complete catalog currently loaded in this browser,
        including drafts, pending review, approved, and archived games.
      </p>
      <div className="admin-storage-key">
        Local storage key <code>{storageKey}</code>
      </div>
      <div className="catalog-backup-warning" role="note">
        This export is specific to this browser profile. Another browser,
        browser profile, or device may have a separate catalog. Keep the
        downloaded JSON file unchanged as your backup.
      </div>
      <button
        className="admin-secondary-button"
        disabled={!canExport}
        onClick={exportCatalog}
        type="button"
      >
        Download complete JSON backup
      </button>
      {!canExport && (
        <p className="catalog-transfer-error" role="alert">
          A complete local catalog is not available to export. Review the
          storage error above before continuing.
        </p>
      )}

      <label className="catalog-file-input">
        Preview one or more backup files
        <input
          accept="application/json,.json"
          multiple
          onChange={(event) => void inspectFiles(event)}
          type="file"
        />
      </label>
      <p className="catalog-preview-note">
        Preview only: files are checked in this browser and are not uploaded or
        imported. Conflicting IDs must be resolved before any database import.
      </p>
      {loading && <p role="status">Checking backup files…</p>}
      {fileError && (
        <p className="catalog-transfer-error" role="alert">
          {fileError}
        </p>
      )}
      {preview && (
        <div className="catalog-preview-results" role="status">
          <h3>Backup preview</h3>
          <p>
            Files: {preview.files.length} · Valid records: {preview.validGameCount} ·
            New IDs: {preview.newGames.length}
          </p>
          {preview.files.map((file) => (
            <p className="catalog-preview-file" key={file}>
              {file}
            </p>
          ))}
          {preview.warnings.map((warning) => (
            <p className="catalog-preview-warning" key={warning}>
              {warning}
            </p>
          ))}
          {preview.exactDuplicates.map((message) => (
            <p className="catalog-preview-warning" key={message}>
              {message}
            </p>
          ))}
          {preview.existingMatches.map((message) => (
            <p className="catalog-preview-warning" key={message}>
              {message}
            </p>
          ))}
          {preview.conflicts.map((message) => (
            <p className="catalog-transfer-error" key={message}>
              {message}
            </p>
          ))}
          {preview.issues.map((message) => (
            <p className="catalog-transfer-error" key={message}>
              {message}
            </p>
          ))}
          {preview.conflicts.length === 0 && preview.issues.length === 0 && (
            <p className="catalog-preview-success">
              No conflicting records or invalid games were found. No data has
              been imported.
            </p>
          )}
        </div>
      )}
    </section>
  )
}
