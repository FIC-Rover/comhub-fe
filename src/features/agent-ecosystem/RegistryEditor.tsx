import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button, RequiredMark } from '@/components/Ui'
import type { RegistryInput, RegistryKind, RegistryResource, RegistrySpec } from '@/services/agentregistry'
import styles from './Registry.module.css'

type Field = { label: string; path: string; options?: string[]; multiline?: boolean; hint?: string; required?: boolean }

const fields: Record<RegistryKind, Field[]> = {
  agents: [
    { label: 'Container image', path: 'source.image', hint: 'e.g. ghcr.io/team/agent:1.0.0' },
    { label: 'Protocol', path: 'source.protocol', options: ['A2A', 'HTTP', 'OpenAIResponses'] },
  ],
  mcpservers: [
    { label: 'Remote MCP URL', path: 'remote.url', hint: 'https://example.com/mcp', required: true },
    { label: 'Transport', path: 'remote.type', options: ['streamable-http', 'sse'], required: true },
  ],
  skills: [
    { label: 'Git repository URL', path: 'source.repository.url', hint: 'https://github.com/team/skills' },
    { label: 'Branch', path: 'source.repository.branch' },
    { label: 'Commit SHA', path: 'source.repository.commit' },
    { label: 'Skill subfolder', path: 'source.repository.subfolder' },
  ],
  prompts: [{ label: 'Prompt content', path: 'content', multiline: true }],
}

function asObject(value: unknown): RegistrySpec {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value as RegistrySpec : {}
}

function readField(spec: RegistrySpec, path: string) {
  const value = path.split('.').reduce<unknown>((current, key) => asObject(current)[key], spec)
  return typeof value === 'string' ? value : ''
}

function writeField(spec: RegistrySpec, [key, ...parents]: string[], value: string): RegistrySpec {
  const next = { ...spec }
  const entry = parents.length ? writeField(asObject(spec[key]), parents, value) : value
  if (entry === '' || (typeof entry === 'object' && !Object.keys(entry).length)) delete next[key]
  else next[key] = entry
  return next
}

function parseSpec(raw: string): RegistrySpec {
  const parsed: unknown = JSON.parse(raw)
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('The spec must be a JSON object.')
  return parsed as RegistrySpec
}

export function RegistryEditor({ kind, resource, pending, error, onSave, onClose }: {
  kind: RegistryKind
  resource?: RegistryResource
  pending: boolean
  error?: string
  onSave: (input: RegistryInput) => void
  onClose: () => void
}) {
  const [name, setName] = useState(resource?.metadata.name ?? '')
  const [tag, setTag] = useState(resource?.metadata.tag ?? 'latest')
  const [spec, setSpec] = useState<RegistrySpec>(() => resource?.spec ?? (
    kind === 'mcpservers' ? { remote: { type: 'streamable-http' } } : {}))
  const [json, setJson] = useState<string | undefined>(() => kind === 'mcpservers' && resource?.spec.source
    ? JSON.stringify(resource.spec, null, 2) : undefined)
  const [validation, setValidation] = useState<string>()

  const formFields: Field[] = [
    ...(kind === 'prompts' ? [] : [{ label: 'Display title', path: 'title' }]),
    { label: 'Description', path: 'description', multiline: true },
    ...fields[kind],
  ]

  function changeMode() {
    setValidation(undefined)
    if (json === undefined) {
      setJson(JSON.stringify(spec, null, 2))
      return
    }
    try {
      const next = parseSpec(json)
      if (kind === 'mcpservers' && next.source) {
        setValidation('Packaged MCP servers use the JSON editor.')
        return
      }
      setSpec(next)
      setJson(undefined)
    } catch {
      setValidation('Enter a valid spec JSON object before switching to the form.')
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    try {
      const next = json === undefined ? spec : parseSpec(json)
      setValidation(undefined)
      onSave({ name: name.trim(), tag: tag.trim(), spec: next })
    } catch {
      setValidation('Enter a valid spec JSON object.')
    }
  }

  return (
    <form className={styles.dialogBody} onSubmit={submit}>
      <fieldset className={styles.editor} disabled={pending}>
        <div className={styles.fields}>
          <label><span>Name<RequiredMark /></span>
            <input autoFocus required maxLength={253} pattern={'[a-z0-9](?:[a-z0-9\\-]{0,61}[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9\\-]{0,61}[a-z0-9])?)*'}
              title="Use lowercase letters, numbers, hyphens, and dots." readOnly={Boolean(resource)}
              value={name} onChange={event => setName(event.target.value)} />
          </label>
          <label><span>Tag<RequiredMark /></span>
            <input required maxLength={128} pattern={'[A-Za-z0-9_][A-Za-z0-9_.\\-]{0,127}'} readOnly={Boolean(resource)}
              value={tag} onChange={event => setTag(event.target.value)} />
          </label>
        </div>
        {json === undefined ? (
          <div className={styles.editor}>
            {formFields.map(field => {
              const value = readField(spec, field.path)
              const required = field.required || (field.path === 'source.repository.url'
                && Boolean(readField(spec, 'source.repository.branch') || readField(spec, 'source.repository.commit')))
              const onChange = (next: string) => setSpec(current => writeField(current, field.path.split('.'), next))
              return (
                <label key={field.path}><span>{field.label}{required && <RequiredMark />}</span>
                  {field.options ? (
                    <select value={value} onChange={event => onChange(event.target.value)} required={required}>
                      {value && !field.options.includes(value) && <option>{value}</option>}
                      <option value="">{kind === 'mcpservers' ? 'Select transport' : 'Default (A2A)'}</option>
                      {field.options.map(option => <option key={option}>{option}</option>)}
                    </select>
                  ) : field.multiline ? (
                    <textarea required={required} rows={field.path === 'content' ? 8 : 3} value={value} onChange={event => onChange(event.target.value)} />
                  ) : (
                    <input value={value} placeholder={field.hint} required={required}
                      type={field.path === 'remote.url' ? 'url' : 'text'} onChange={event => onChange(event.target.value)} />
                  )}
                </label>
              )
            })}
          </div>
        ) : (
          <label><span>Spec JSON<RequiredMark /></span>
            <textarea required className={styles.code} rows={12} spellCheck={false} value={json} onChange={event => setJson(event.target.value)} />
          </label>
        )}
        <div className={styles.editorOptions}>
          <Button onClick={changeMode}>{json === undefined ? 'Edit spec as JSON' : 'Use form'}</Button>
          {kind === 'mcpservers' && <small>For a packaged server, use <code>source.package</code> in JSON in place of <code>remote</code>.</small>}
          {kind === 'agents' && <small>Use JSON to add resource references such as <code>instructions</code>, <code>skills</code>, and <code>mcpServers</code>.</small>}
        </div>
      </fieldset>
      {(validation ?? error) && <p className={styles.error} role="alert">{validation ?? error}</p>}
      <footer className={styles.actions}>
        <Button onClick={onClose} disabled={pending}>Cancel</Button>
        <Button type="submit" className={styles.primary} disabled={pending}>{pending ? 'Saving…' : resource ? 'Save changes' : 'Publish'}</Button>
      </footer>
    </form>
  )
}
