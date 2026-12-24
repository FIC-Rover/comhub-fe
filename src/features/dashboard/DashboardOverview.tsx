import { ArrowRight, ArrowUpRight, Bell, CalendarDays, CircleDot } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, Label, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, PageHeader } from '@/components/Ui'
import { navigation } from '@/constants/navigation'
import { notifications, recentActivity, resourceActivity, resourceSummary } from './mock'
import styles from './DashboardOverview.module.css'

const totalResources = resourceSummary.reduce((total, resource) => total + resource.count, 0)

function SummaryCards() {
  return (
    <ul className={styles.summary} aria-label="Workspace overview statistics">
      {resourceSummary.map(({ label, count, detail, icon: Icon, path }, index) => (
        <li key={path}>
          <Link className={styles.stat} to={path}>
            <div className={styles.statTop}>
              <span className={`${styles.iconTile} ${index === 2 ? styles.warm : ''}`}><Icon size={19} aria-hidden="true" /></span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </div>
            <strong className={styles.statValue}>{count}</strong>
            <span className={styles.statLabel}>{label}</span>
            <span className={styles.caption}>{detail}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function ActivityChart() {
  return (
    <Card>
      <div className={styles.panelHeader}>
        <div><h2>Resource activity</h2><p>Resource events per day</p></div>
        <span className={styles.date}><CalendarDays size={15} aria-hidden="true" /> Jun 5–11, 2026</span>
      </div>
      <div className={styles.area}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart data={resourceActivity} margin={{ top: 8, right: 12, bottom: 0, left: 0 }} aria-label="Daily resource events from June 5 to June 11, 2026">
            <defs>
              <linearGradient id="activity-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#829b78" stopOpacity={0.34} />
                <stop offset="100%" stopColor="#829b78" stopOpacity={0.06} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="4 4" />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tickMargin={9} minTickGap={15} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={30} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
            <Tooltip labelStyle={{ color: 'var(--text)' }} />
            <Area type="monotone" dataKey="events" name="Events" stroke="#58705b" strokeWidth={2.5} fill="url(#activity-fill)" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

function DistributionChart() {
  const distribution = resourceSummary.map(resource => ({ name: resource.label, value: resource.count, fill: resource.color }))

  return (
    <Card>
      <div className={styles.panelHeader}><div><h2>Resource distribution</h2><p>Catalog items by category</p></div></div>
      <div className={styles.donut} aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart accessibilityLayer={false}>
            <Pie data={distribution} dataKey="value" nameKey="name" innerRadius="65%" outerRadius="87%" cornerRadius={4}
              paddingAngle={3} stroke="none" startAngle={90} endAngle={-270} isAnimationActive={false}>
              <Label position="center" content={({ viewBox }) => {
                if (!viewBox || !('cx' in viewBox) || !('cy' in viewBox)) return null
                return (
                  <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle">
                    <tspan className={styles.donutCount} x={viewBox.cx} dy="-1">{totalResources}</tspan>
                    <tspan className={styles.donutLabel} x={viewBox.cx} dy="19">Total items</tspan>
                  </text>
                )
              }} />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className={styles.legend} aria-label={`Resource distribution, ${totalResources} total items`}>
        {distribution.map(item => <li key={item.name}><span style={{ backgroundColor: item.fill }} /><span>{item.name}</span><strong>{item.value}</strong></li>)}
      </ul>
    </Card>
  )
}

export function DashboardOverview() {
  return (
    <div className={styles.dashboard}>
      <PageHeader title={navigation.dashboard.label} description="Sample resource activity and recent updates across ComHub." />

      <SummaryCards />

      <div className={styles.bento}>
        <ActivityChart />
        <DistributionChart />
        <Card>
          <div className={styles.panelHeader}><div><h2>Recent activity</h2><p>Latest changes across the workspace</p></div></div>
          <ul className={styles.updates}>
            {recentActivity.map(item => <li key={item.title}><Link to={item.path}>
              <span className={styles.iconTile}><CircleDot size={16} aria-hidden="true" /></span>
              <span><strong>{item.title}</strong><span className={styles.caption}>{item.detail}</span></span>
              <ArrowRight className={styles.rowArrow} size={16} aria-hidden="true" />
            </Link></li>)}
          </ul>
        </Card>
        <Card>
          <div className={styles.panelHeader}><div><h2>Notifications</h2><p>Updates that may need a look</p></div></div>
          <ul className={styles.updates}>
            {notifications.map(item => <li key={item.title}><Link to={item.path}>
              <span className={`${styles.iconTile} ${styles.warm}`}><Bell size={15} aria-hidden="true" /></span>
              <span><strong>{item.title}</strong><span className={styles.caption}>{item.detail}</span></span>
            </Link></li>)}
          </ul>
        </Card>
      </div>
    </div>
  )
}
