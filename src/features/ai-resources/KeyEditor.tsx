import { useState } from 'react'
import type { FormEvent } from 'react'
import { X } from 'lucide-react'
import { Button, RequiredMark, SearchInput } from '@/components/Ui'
import type { OmniRouteKey, OmniRouteKeyInput, OmniRouteModel } from '@/services/omniroute'
import { matchesSearch } from '@/utils/matchesSearch'
import styles from './OmniRoute.module.css'

function localInputValue(instant: string | null | undefined) {
  if (!instant) return ''
  const date = new Date(instant)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

export function KeyEditor({ existing, models, pending, error, onSave }: {
  existing?: OmniRouteKey
  models: OmniRouteModel[]
  pending: boolean
  error?: string
  onSave: (input: OmniRouteKeyInput) => void
}) {
  const initialExpiry = localInputValue(existing?.expiresAt)
  const [name, setName] = useState(existing?.name ?? '')
  const [expiry, setExpiry] = useState(initialExpiry)
  const [selected, setSelected] = useState(() => new Set(existing?.allowedModels))
  const [query, setQuery] = useState('')
  const [validation, setValidation] = useState<string>()
  const visible = models.filter(model => matchesSearch(query, model.id, model.provider))
  const modelIds = new Set(models.map(model => model.id))
  const selectedIds = [...selected]

  function toggle(id: string) {
    setSelected(current => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else if (next.size < 1000) next.add(id)
      return next
    })
    setValidation(undefined)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !selected.size) {
      setValidation('Enter a name and select at least one model.')
      return
    }
    if (selectedIds.some(id => !modelIds.has(id))) {
      setValidation('Remove models outside the connected catalog before saving.')
      return
    }
    const date = expiry ? new Date(expiry === initialExpiry ? existing?.expiresAt ?? expiry : expiry) : null
    if (date && !(date.getTime() > Date.now())) {
      setValidation('Choose a future expiration time or clear the field.')
      return
    }

    setValidation(undefined)
    const expiresAt = expiry === initialExpiry ? existing?.expiresAt ?? null : date?.toISOString() ?? null
    onSave({ name: name.trim(), modelIds: selectedIds, expiresAt })
  }

  return (
    <form className={styles.dialogBody} onSubmit={submit}>
      <fieldset disabled={pending} className={styles.editor}>
        <div className={styles.fields}>
          <label><span>Key name<RequiredMark /></span><input required maxLength={200} value={name} onChange={event => setName(event.target.value)} autoFocus /></label>
          <label>Expires (optional, local time)
            <input type="datetime-local" value={expiry} onChange={event => setExpiry(event.target.value)} />
          </label>
        </div>
        <fieldset className={styles.picker}>
          <legend>Allowed models<RequiredMark /></legend>
          <div className={styles.pickerToolbar} onKeyDown={event => { if (event.key === 'Enter') event.preventDefault() }}>
            <SearchInput label="Find a model" value={query} onChange={setQuery} />
            <span aria-live="polite">{selected.size} selected</span>
          </div>
          {selected.size > 0 && (
            <ul className={styles.selectedModels} aria-label="Selected models">
              {selectedIds.map(id => (
                <li key={id}>
                  <button type="button" title={modelIds.has(id) ? id : `${id} · Outside the current catalog`}
                    aria-label={`Remove ${id}`} onClick={() => toggle(id)}>
                    <code>{id}</code><X size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className={styles.modelOptions}>
            {visible.length ? visible.map(model => (
              <label key={model.id}>
                <input type="checkbox" checked={selected.has(model.id)} disabled={selected.size >= 1000 && !selected.has(model.id)}
                  onChange={() => toggle(model.id)} />
                <code>{model.id}</code>
                <small>{model.provider}</small>
              </label>
            )) : <p>No matching models.</p>}
          </div>
        </fieldset>
      </fieldset>
      {(validation ?? error) && <p className={styles.error} role="alert">{validation ?? error}</p>}
      <footer className={styles.actions}>
        <Button type="submit" disabled={pending} className={styles.primary}>
          {pending ? 'Saving…' : existing ? 'Save changes' : 'Create API key'}
        </Button>
      </footer>
    </form>
  )
}
