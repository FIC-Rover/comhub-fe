import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/Ui'
import { maxDriveUpload, previewDriveFile, saveDriveFile, trashDriveFile } from '@/services/drive'
import type { DriveFile } from '@/services/drive'
import styles from './FileExplorer.module.css'

export type DriveAction = { type: 'upload' | 'folder' } | { type: 'preview' | 'edit' | 'trash'; file: DriveFile }

export function DriveDialog({ action, token, folderId, onClose, onComplete }: {
  action: DriveAction
  token: string
  folderId: string
  onClose: () => void
  onComplete: (message: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useId()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  const [preview, setPreview] = useState<{ url: string; type: string } | { text: string }>()
  const file = 'file' in action ? action.file : undefined
  const previewId = action.type === 'preview' ? action.file.id : undefined
  const canReplace = file?.capabilities?.canModifyContent && !file.mimeType.startsWith('application/vnd.google-apps.')
  const close = () => dialog.current?.close()

  useEffect(() => {
    const modal = dialog.current
    if (modal && !modal.open) modal.showModal()
  }, [])

  useEffect(() => {
    if (!previewId) return
    const controller = new AbortController()
    let url: string | undefined
    void previewDriveFile(token, previewId, controller.signal).then(async blob => {
      if (blob.type.startsWith('text/plain')) {
        const text = await blob.text()
        if (!controller.signal.aborted) setPreview({ text })
      } else if (!controller.signal.aborted) {
        url = URL.createObjectURL(blob)
        setPreview({ url, type: blob.type })
      }
    }).catch((failure: Error) => {
      if (!controller.signal.aborted) setError(failure.message)
    })
    return () => {
      controller.abort()
      if (url) URL.revokeObjectURL(url)
    }
  }, [previewId, token])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = new FormData(event.currentTarget)
    const upload = form.get('file')
    if (upload instanceof File && upload.size > maxDriveUpload) {
      setError('Choose a file up to 50 MB.')
      return
    }
    if (upload instanceof File && !upload.name) form.delete('file')
    if (action.type === 'upload' && upload instanceof File) form.set('name', upload.name)
    if (action.type === 'folder') form.set('folder', 'true')
    form.set('folderId', folderId)
    setPending(true)
    setError(undefined)
    try {
      if (action.type === 'trash') await trashDriveFile(token, action.file.id)
      else await saveDriveFile(token, file?.id, form)
      onComplete(action.type === 'trash' ? 'Moved to Google Drive trash.' : 'Saved to Google Drive.')
      close()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Google Drive request failed.')
    } finally {
      setPending(false)
    }
  }

  const title = { upload: 'Upload file', folder: 'New folder', preview: file?.name, edit: 'Edit file details', trash: 'Move to trash' }[action.type]
  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby={heading} onClose={onClose}
      onCancel={event => { if (pending) event.preventDefault() }}>
      <header className={styles.dialogHeader}>
        <h2 id={heading}>{title}</h2>
        <Button onClick={close} disabled={pending}>Close</Button>
      </header>
      {action.type === 'preview' ? (
        <div className={styles.dialogBody}>
          {error ? <p role="alert">{error}</p> : preview ? (
            'text' in preview ? <pre>{preview.text}</pre> : preview.type === 'application/pdf' ? (
              <object data={preview.url} type="application/pdf" aria-label={file?.name}>
                <p>Open the file in Google Drive to view the PDF.</p>
              </object>
            ) : <img src={preview.url} alt={file?.name} />
          ) : <p role="status">Loading preview…</p>}
          {file?.webViewLink && <a href={file.webViewLink} target="_blank" rel="noreferrer">Open in Google Drive</a>}
        </div>
      ) : (
        <form className={styles.dialogBody} onSubmit={event => void submit(event)}>
          {(action.type === 'folder' || action.type === 'edit') && (
            <label>Name<input name="name" defaultValue={file?.name} maxLength={250} disabled={pending}
              readOnly={action.type === 'edit' && !file?.capabilities?.canRename} required /></label>
          )}
          {(action.type === 'upload' || (action.type === 'edit' && canReplace)) && (
            <label>{action.type === 'upload' ? 'File' : 'Replace file contents'}
              <input name="file" type="file" disabled={pending} required={action.type === 'upload'} /></label>
          )}
          {action.type === 'edit' && !canReplace && file?.webViewLink && (
            <a href={file.webViewLink} target="_blank" rel="noreferrer">Open in Google Drive</a>
          )}
          {action.type === 'trash' && <p>Move <strong>{action.file.name}</strong> to Google Drive trash?</p>}
          {error && <p role="alert">{error}</p>}
          <footer className={styles.actions}>
            <Button type="submit" disabled={pending}>{pending ? 'Saving…' : action.type === 'trash' ? 'Move to trash' : 'Save'}</Button>
          </footer>
        </form>
      )}
    </dialog>
  )
}
