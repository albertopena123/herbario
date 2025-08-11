"use client"

import * as React from "react"
import { useRouter } from 'next/navigation'
import { toast } from "sonner"
import { 
  IconLoader2, 
  IconCheck, 
  IconX,
  IconShield,
  IconLayoutDashboard,
  IconLeaf,
  IconMicroscope,
  IconCoins,
  IconUsers,
  IconFileText,
  IconSettings
} from "@tabler/icons-react"

import type { Role, Module, Permission } from '@/types'
import { getModulesWithPermissions, updateRolePermissions } from '@/app/actions/roles'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

interface PermissionsDialogProps {
  role: Role | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const moduleIcons: Record<string, React.ElementType> = {
  dashboard: IconLayoutDashboard,
  specimens: IconLeaf,
  identifications: IconMicroscope,
  loans: IconCoins,
  users: IconUsers,
  roles: IconShield,
  reports: IconFileText,
  settings: IconSettings,
}

const actionLabels: Record<string, string> = {
  view: 'Ver',
  create: 'Crear',
  edit: 'Editar',
  delete: 'Eliminar',
  export: 'Exportar',
  import: 'Importar',
}

interface ModuleWithPermissions {
  id: string
  name: string
  displayName: string
  description: string | null
  icon: string | null
  route: string | null
  order: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  permissions: Array<{
    id: string
    name: string
    displayName: string
    action: string
    moduleId: string
    createdAt: Date
  }>
}

export function PermissionsDialog({ 
  role, 
  open, 
  onOpenChange 
}: PermissionsDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [modules, setModules] = React.useState<ModuleWithPermissions[]>([])
  const [selectedPermissions, setSelectedPermissions] = React.useState<Set<string>>(new Set())
  const router = useRouter()

  React.useEffect(() => {
    if (open && role) {
      loadPermissions()
    }
  }, [open, role])

  const loadPermissions = async () => {
    if (!role) return
    
    setLoading(true)
    try {
      const result = await getModulesWithPermissions(role.id)
      
      if (result.success && result.data) {
        setModules(result.data.modules)
        const activePermissions = new Set(
          result.data.rolePermissions.map(p => p.permissionId)
        )
        setSelectedPermissions(activePermissions)
      } else {
        toast.error("Error al cargar los permisos")
      }
    } catch (error) {
      console.error("Error:", error)
      toast.error("Error inesperado al cargar los permisos")
    } finally {
      setLoading(false)
    }
  }

  const handlePermissionToggle = (permissionId: string) => {
    const newPermissions = new Set(selectedPermissions)
    if (newPermissions.has(permissionId)) {
      newPermissions.delete(permissionId)
    } else {
      newPermissions.add(permissionId)
    }
    setSelectedPermissions(newPermissions)
  }

  const handleModuleToggle = (module: ModuleWithPermissions) => {
    const modulePermissionIds = module.permissions.map(p => p.id)
    const allSelected = modulePermissionIds.every(id => selectedPermissions.has(id))
    
    const newPermissions = new Set(selectedPermissions)
    
    if (allSelected) {
      // Deselect all module permissions
      modulePermissionIds.forEach(id => newPermissions.delete(id))
    } else {
      // Select all module permissions
      modulePermissionIds.forEach(id => newPermissions.add(id))
    }
    
    setSelectedPermissions(newPermissions)
  }

  const onSubmit = async () => {
    if (!role) return
    
    setSaving(true)
    try {
      const result = await updateRolePermissions(
        role.id,
        Array.from(selectedPermissions)
      )

      if (result.success) {
        toast.success("Permisos actualizados correctamente")
        onOpenChange(false)
        router.refresh()
      } else {
        toast.error(result.error || "Error al actualizar los permisos")
      }
    } catch (error) {
      console.error("Error:", error)
      toast.error("Error inesperado al actualizar los permisos")
    } finally {
      setSaving(false)
    }
  }

  const isSystemRole = !!(role && ['superadmin', 'admin'].includes(role.name))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IconShield className="h-5 w-5" />
            Gestionar Permisos - {role?.name}
          </DialogTitle>
          <DialogDescription>
            Selecciona los permisos que deseas asignar a este rol.
            {isSystemRole && " Los roles del sistema tienen permisos completos por defecto."}
          </DialogDescription>
        </DialogHeader>
        
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <IconLoader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-6">
              {modules.map((module) => {
                if (module.permissions.length === 0) return null
                
                const Icon = moduleIcons[module.name.toLowerCase()] || IconShield
                const modulePermissionIds = module.permissions.map(p => p.id)
                const selectedCount = modulePermissionIds.filter(id => 
                  selectedPermissions.has(id)
                ).length
                const allSelected = selectedCount === modulePermissionIds.length
                const someSelected = selectedCount > 0 && selectedCount < modulePermissionIds.length
                
                return (
                  <div key={module.id} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className="h-5 w-5 text-muted-foreground" />
                        <h4 className="font-medium">{module.displayName}</h4>
                        <Badge variant="secondary" className="ml-2">
                          {selectedCount}/{modulePermissionIds.length}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleModuleToggle(module)}
                        disabled={isSystemRole}
                      >
                        {allSelected ? (
                          <>
                            <IconX className="mr-1 h-4 w-4" />
                            Quitar todos
                          </>
                        ) : (
                          <>
                            <IconCheck className="mr-1 h-4 w-4" />
                            Seleccionar todos
                          </>
                        )}
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 pl-7">
                      {module.permissions.map((permission) => {
                        const isSelected = selectedPermissions.has(permission.id)
                        const actionLabel = permission.displayName || actionLabels[permission.action] || permission.action
                        
                        return (
                          <div
                            key={permission.id}
                            className={cn(
                              "flex items-center space-x-2 rounded-lg border p-3 transition-colors",
                              isSelected 
                                ? "border-primary/50 bg-primary/5" 
                                : "border-border hover:bg-muted/50"
                            )}
                          >
                            <Checkbox
                              id={permission.id}
                              checked={isSelected}
                              onCheckedChange={() => handlePermissionToggle(permission.id)}
                              disabled={isSystemRole}
                            />
                            <label
                              htmlFor={permission.id}
                              className="flex-1 cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                              {actionLabel}
                            </label>
                          </div>
                        )
                      })}
                    </div>
                    
                    {module !== modules[modules.length - 1] && (
                      <Separator className="mt-4" />
                    )}
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        )}
        
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancelar
          </Button>
          <Button 
            onClick={onSubmit} 
            disabled={loading || saving || isSystemRole}
          >
            {saving && (
              <IconLoader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Guardar Permisos
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}