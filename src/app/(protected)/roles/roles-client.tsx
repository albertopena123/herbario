"use client"

import * as React from 'react'
import { IconPlus, IconShield } from '@tabler/icons-react'
import type { Role } from '@/types'
import { RolesDataTable } from '@/components/roles/roles-data-table'
import { RoleFormDialog } from '@/components/roles/role-form-dialog'
import { PermissionsDialog } from '@/components/roles/permissions-dialog'
import { Button } from '@/components/ui/button'

interface RoleWithCount extends Role {
  _count?: {
    users: number
  }
}

interface RolesClientProps {
  initialRoles: RoleWithCount[]
}

export function RolesClient({ initialRoles }: RolesClientProps) {
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false)
  const [editDialogOpen, setEditDialogOpen] = React.useState(false)
  const [permissionsDialogOpen, setPermissionsDialogOpen] = React.useState(false)
  const [selectedRole, setSelectedRole] = React.useState<Role | null>(null)

  const handleEdit = (role: Role) => {
    setSelectedRole(role)
    setEditDialogOpen(true)
  }

  const handleManagePermissions = (role: Role) => {
    setSelectedRole(role)
    setPermissionsDialogOpen(true)
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <IconShield className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Gestión de Roles</h1>
            <p className="text-sm md:text-base text-muted-foreground">
              Administra los roles y permisos del sistema
            </p>
          </div>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <IconPlus className="mr-2 h-4 w-4" />
          Nuevo Rol
        </Button>
      </div>

      <div className="flex-1">
        <RolesDataTable
          initialRoles={initialRoles}
          onEdit={handleEdit}
          onManagePermissions={handleManagePermissions}
        />
      </div>

      <RoleFormDialog
        role={null}
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
      
      <RoleFormDialog
        role={selectedRole}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
      />
      
      <PermissionsDialog
        role={selectedRole}
        open={permissionsDialogOpen}
        onOpenChange={setPermissionsDialogOpen}
      />
    </div>
  )
}