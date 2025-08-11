import { Metadata } from 'next'
import { getRoles } from '@/app/actions/roles'
import { RolesClient } from './roles-client'

export const metadata: Metadata = {
  title: 'Roles - Herbario Digital',
  description: 'Gestión de roles y permisos del sistema',
}

export default async function RolesPage() {
  const rolesResult = await getRoles()
  const roles = rolesResult.success && rolesResult.data ? rolesResult.data : []

  return <RolesClient initialRoles={roles} />
}