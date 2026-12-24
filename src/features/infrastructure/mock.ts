export const assetCategories = ['Devices', 'Virtual Machines', 'Networks'] as const

interface InfrastructureAsset {
  name: string
  category: typeof assetCategories[number]
  type: string
  location: string
  role: string
  status: 'Active' | 'Maintenance' | 'Reserved'
}

export const assets: InfrastructureAsset[] = [
  { name: 'edge-router-01', category: 'Devices', type: 'Router', location: 'HQ · Network Room', role: 'Edge routing', status: 'Active' },
  { name: 'storage-node-02', category: 'Devices', type: 'Storage server', location: 'West Datacenter', role: 'Shared storage', status: 'Maintenance' },
  { name: 'portal-app-01', category: 'Virtual Machines', type: 'Virtual machine', location: 'West Datacenter', role: 'Production', status: 'Active' },
  { name: 'workspace-staging', category: 'Virtual Machines', type: 'Virtual machine', location: 'West Datacenter', role: 'Staging', status: 'Reserved' },
  { name: 'hq-office-net', category: 'Networks', type: 'VLAN', location: 'HQ · Network Room', role: 'Office network', status: 'Active' },
  { name: 'services-backbone', category: 'Networks', type: 'Private subnet', location: 'West Datacenter', role: 'Internal services', status: 'Active' },
]
