import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Building2, CircleAlert, LoaderCircle, LogIn, UserRound, UsersRound, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandMark } from '@/components/Brand'
import { Badge, Button, Card, EmptyState, SearchInput, Table, Tabs } from '@/components/Ui'
import collection from '@/components/Collection.module.css'
import { loginPath } from '@/constants/auth'
import { useAuthSession } from '@/features/auth/authContext'
import { getOrganization } from '@/services/organization'
import type { Department, Person } from '@/services/organization'
import { matchesSearch } from '@/utils/matchesSearch'
import styles from './OrganizationDirectory.module.css'

type DepartmentTeam = Department & { leader?: Person; members: Person[] }
type Organization = Awaited<ReturnType<typeof getOrganization>>

function Avatar({ person }: { person?: Person }) {
  const [first, ...rest] = person?.fullName.trim().split(/\s+/) ?? []
  const initials = (first?.[0] ?? '') + (rest.at(-1)?.[0] ?? '')

  return (
    <span className={styles.avatar} aria-hidden="true">
      {initials ? initials.toLocaleUpperCase() : <UserRound size={16} />}
    </span>
  )
}

function DepartmentLead({ team }: { team: DepartmentTeam }) {
  const name = team.leader?.fullName ?? (team.leaderId ? 'Lead unavailable' : 'No lead assigned')
  return (
    <span className={styles.person}>
      <Avatar person={team.leader} />
      <span><strong>{name}</strong><small>Department lead</small></span>
    </span>
  )
}

function DepartmentNode({ team, onOpen }: { team: DepartmentTeam; onOpen: () => void }) {
  return (
    <button type="button" className={styles.department} aria-haspopup="dialog" onClick={onOpen}>
      <span className={styles.departmentHeading}>
        <span className={collection.tile}><Building2 size={19} aria-hidden="true" /></span>
        <strong>{team.name}</strong>
      </span>
      <DepartmentLead team={team} />
      <span className={styles.departmentFooter}>
        <UsersRound size={15} aria-hidden="true" />
        {team.members.length} {team.members.length === 1 ? 'member' : 'members'}
        <ArrowUpRight size={17} className={styles.openIcon} aria-hidden="true" />
      </span>
    </button>
  )
}

function OrganizationChart({ teams, peopleCount, onOpen }: {
  teams: DepartmentTeam[]
  peopleCount: number
  onOpen: (team: DepartmentTeam) => void
}) {
  return (
    <Card className={styles.chart}>
      <header className={styles.chartHeader}>
        <h2>Organization chart</h2>
        <dl className={styles.stats}>
          <div><dt>Departments</dt><dd>{teams.length}</dd></div>
          <div><dt>People</dt><dd>{peopleCount}</dd></div>
        </dl>
      </header>
      {teams.length > 0 ? (
        <div className={styles.canvas}>
          <div className={styles.root}>
            <BrandMark />
            <strong>ComHub</strong>
          </div>
          <div className={styles.branchViewport} role="region" aria-label="Department branches" tabIndex={0}>
            <ul className={styles.branches}>
              {teams.map(team => (
                <li key={team.id} className={styles.branch}>
                  <DepartmentNode team={team} onOpen={() => onOpen(team)} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : <EmptyState description="No departments have been added yet." />}
    </Card>
  )
}

function PeopleDirectory({ people, teams }: { people: Person[]; teams: DepartmentTeam[] }) {
  const [query, setQuery] = useState('')
  const departmentNames = new Map(teams.map(team => [team.id, team.name]))
  const results = people.map(person => ({
    ...person,
    departmentName: departmentNames.get(person.departmentId) ?? person.department,
  })).filter(person => matchesSearch(query, person.fullName, person.email, person.departmentName, person.jobTitle))

  return (
    <>
      <div className={collection.toolbar}><SearchInput label="Search people" value={query} onChange={setQuery} /></div>
      {results.length ? (
        <Table label="People directory" columns={['Name', 'Email', 'Department', 'Job title']}>
          {results.map(person => (
            <tr key={person.id}>
              <td><span className={collection.cell}><Avatar person={person} /><strong>{person.fullName}</strong></span></td>
              <td>{person.email}</td><td>{person.departmentName}</td><td>{person.jobTitle}</td>
            </tr>
          ))}
        </Table>
      ) : <EmptyState description={people.length ? 'Try a different name, email, department or job title.' : 'No people have been added yet.'} />}
    </>
  )
}

function OrganizationViews({ data }: { data: Organization }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState<DepartmentTeam>()
  const people = data.people.toSorted((a, b) => a.fullName.localeCompare(b.fullName))
  const peopleById = new Map(people.map(person => [person.id, person]))
  const membersByDepartment = new Map<number, Person[]>()
  for (const person of people) {
    const members = membersByDepartment.get(person.departmentId)
    if (members) members.push(person)
    else membersByDepartment.set(person.departmentId, [person])
  }
  const teams = data.departments.toSorted((a, b) => a.name.localeCompare(b.name)).map(department => ({
    ...department,
    leader: department.leaderId ? peopleById.get(department.leaderId) : undefined,
    members: membersByDepartment.get(department.id) ?? [],
  }))

  function openDepartment(team: DepartmentTeam) {
    setSelected(team)
    dialog.current?.showModal()
  }

  return (
    <>
      <Tabs label="Organization views" tabs={[
        { label: 'Overview', content: <OrganizationChart teams={teams} peopleCount={people.length} onOpen={openDepartment} /> },
        { label: 'People', content: <PeopleDirectory people={people} teams={teams} /> },
        { label: 'Departments', content: teams.length ? (
          <ul className={styles.departmentGrid}>
            {teams.map(team => <li key={team.id}><DepartmentNode team={team} onOpen={() => openDepartment(team)} /></li>)}
          </ul>
        ) : <EmptyState description="No departments have been added yet." /> },
      ]} />
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="organization-department-title">
        <header className={styles.dialogHeader}>
          <span className={collection.tile}><Building2 size={20} aria-hidden="true" /></span>
          <h2 id="organization-department-title">{selected?.name}</h2>
          <Button aria-label="Close department" onClick={() => dialog.current?.close()}><X size={18} aria-hidden="true" /></Button>
        </header>
        {selected && (
          <div className={styles.dialogBody}>
            <DepartmentLead team={selected} />
            <h3>Members <Badge tone="green">{selected.members.length}</Badge></h3>
            {selected.members.length ? (
              <ul className={styles.memberList}>
                {selected.members.map(person => (
                  <li className={styles.person} key={person.id}>
                    <Avatar person={person} />
                    <span><strong>{person.fullName}</strong><small>{person.jobTitle}</small></span>
                  </li>
                ))}
              </ul>
            ) : <p>No members assigned yet.</p>}
          </div>
        )}
      </dialog>
    </>
  )
}

function OrganizationLoading() {
  return <Card className={styles.notice}><p role="status"><LoaderCircle size={20} className={styles.spinner} aria-hidden="true" /> Loading organization…</p></Card>
}

function LiveOrganization({ token }: { token: string }) {
  const [result, setResult] = useState<{ data: Organization } | { error: string }>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void getOrganization(token, controller.signal)
      .then(data => { if (!controller.signal.aborted) setResult({ data }) })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          const message = error instanceof Error && !(error instanceof TypeError)
            ? error.message : 'Could not connect to the organization service.'
          setResult({ error: message })
        }
      })
    return () => controller.abort()
  }, [token, attempt])

  if (!result) return <OrganizationLoading />
  if ('data' in result) return <OrganizationViews data={result.data} />

  return (
    <Card className={styles.notice}>
      <p role="alert"><CircleAlert size={20} aria-hidden="true" /> {result.error}</p>
      <Button onClick={() => { setResult(undefined); setAttempt(current => current + 1) }}>Try again</Button>
    </Card>
  )
}

export function OrganizationDirectory() {
  const session = useAuthSession()
  if (session === undefined) return <OrganizationLoading />
  if (session) return <LiveOrganization key={session.user.id} token={session.access_token} />

  return (
    <Card className={styles.notice}>
      <p>Sign in to view your organization.</p>
      <Link className={styles.signIn} to={loginPath}><LogIn size={17} aria-hidden="true" /> Sign in</Link>
    </Card>
  )
}
