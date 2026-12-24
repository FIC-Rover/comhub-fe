import { useState } from 'react'
import { Building2, UsersRound } from 'lucide-react'
import { Card, EmptyState, SearchInput, Table, Tabs } from '@/components/Ui'
import collection from '@/components/Collection.module.css'
import { matchesSearch } from '@/utils/matchesSearch'
import { departments, employees } from './mock'
import styles from './OrganizationDirectory.module.css'

function OrganizationOverview() {
  const director = employees.find(employee => employee.department === 'leadership')

  return (
    <div className={collection.stack}>
      <div className={collection.grid}>
        <Card className={collection.item}>
          <span className={collection.tile}><UsersRound size={20} aria-hidden="true" /></span>
          <h3>{employees.length} people</h3><p>In the sample directory</p>
        </Card>
        <Card className={collection.item}>
          <span className={collection.tile}><Building2 size={20} aria-hidden="true" /></span>
          <h3>{departments.length} departments</h3><p>Reporting to leadership</p>
        </Card>
      </div>
      <Card className={collection.item}>
        <h2>Organization chart</h2>
        <ul className={styles.orgChart}>
          <li>
            <div className={`${styles.node} ${styles.rootNode}`}><strong>{director?.title}</strong><span>{director?.name}</span></div>
            <ul className={styles.branches}>
              {departments.map(department => {
                const lead = employees.find(employee => employee.department === department.id && employee.title.endsWith('Lead'))
                return <li key={department.id}><div className={styles.node}><strong>{department.name}</strong><span>{lead?.name}</span></div></li>
              })}
            </ul>
          </li>
        </ul>
      </Card>
    </div>
  )
}

function PeopleDirectory() {
  const [query, setQuery] = useState('')
  const people = employees.map(employee => ({
    ...employee,
    departmentName: departments.find(department => department.id === employee.department)?.name ?? 'Leadership',
  })).filter(employee => matchesSearch(query, employee.name, employee.email, employee.title, employee.departmentName))

  return (
    <>
      <div className={collection.toolbar}><SearchInput label="Search people" value={query} onChange={setQuery} /></div>
      {people.length ? <Table label="People directory" columns={['Name', 'Email', 'Department', 'Job title']}>
        {people.map(person => <tr key={person.email}>
          <td><span className={collection.cell}><span className={styles.avatar} aria-hidden="true">{person.initials}</span><strong>{person.name}</strong></span></td>
          <td>{person.email}</td><td>{person.departmentName}</td><td>{person.title}</td>
        </tr>)}
      </Table> : <EmptyState description="Try searching by name, email, department or job title." />}
    </>
  )
}

function Departments() {
  return (
    <div className={collection.grid}>
      {departments.map(department => (
        <Card key={department.id} className={collection.item}>
          <span className={collection.tile}><Building2 size={20} aria-hidden="true" /></span>
          <h2>{department.name}</h2>
          <p>{department.description}</p>
          <div className={collection.details}>{employees.filter(employee => employee.department === department.id).length} assigned</div>
        </Card>
      ))}
    </div>
  )
}

export function OrganizationDirectory() {
  return <Tabs label="Organization views" tabs={[
    { label: 'Overview', content: <OrganizationOverview /> },
    { label: 'People', content: <PeopleDirectory /> },
    { label: 'Departments', content: <Departments /> },
  ]} />
}
