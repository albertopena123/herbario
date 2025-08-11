"use client"

import * as React from "react"
import { useRouter } from 'next/navigation'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { toast } from "sonner"
import { IconLoader2 } from "@tabler/icons-react"

import type { Role } from '@/types'
import { createRole, updateRole } from '@/app/actions/roles'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

const roleFormSchema = z.object({
  name: z.string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(50, "El nombre no puede tener más de 50 caracteres")
    .regex(/^[a-zA-Z0-9_-]+$/, "El nombre solo puede contener letras, números, guiones y guiones bajos"),
  description: z.string()
    .max(255, "La descripción no puede tener más de 255 caracteres")
    .optional()
    .nullable(),
})

type RoleFormValues = z.infer<typeof roleFormSchema>

interface RoleFormDialogProps {
  role?: Role | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RoleFormDialog({ 
  role, 
  open, 
  onOpenChange 
}: RoleFormDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const router = useRouter()
  const isEditing = !!role

  const form = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      name: role?.name || "",
      description: role?.description || "",
    },
  })

  React.useEffect(() => {
    if (role) {
      form.reset({
        name: role.name,
        description: role.description || "",
      })
    } else {
      form.reset({
        name: "",
        description: "",
      })
    }
  }, [role, form])

  const onSubmit = async (values: RoleFormValues) => {
    setLoading(true)
    
    try {
      let result
      
      if (isEditing && role) {
        result = await updateRole(role.id, {
          name: values.name,
          description: values.description || undefined,
        })
      } else {
        result = await createRole({
          name: values.name,
          description: values.description || undefined,
        })
      }

      if (result.success) {
        toast.success(
          isEditing 
            ? "Rol actualizado correctamente" 
            : "Rol creado correctamente"
        )
        onOpenChange(false)
        form.reset()
        router.refresh()
      } else {
        toast.error(result.error || "Error al guardar el rol")
      }
    } catch (error) {
      console.error("Error:", error)
      toast.error("Error inesperado al guardar el rol")
    } finally {
      setLoading(false)
    }
  }

  const isSystemRole = !!(role && ['superadmin', 'admin'].includes(role.name))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Rol" : "Crear Nuevo Rol"}
          </DialogTitle>
          <DialogDescription>
            {isEditing 
              ? "Modifica los detalles del rol existente." 
              : "Define un nuevo rol para tu sistema."}
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Rol</FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      placeholder="ej: editor, revisor, investigador"
                      disabled={loading || isSystemRole}
                    />
                  </FormControl>
                  <FormDescription>
                    Este será el identificador único del rol.
                    {isSystemRole && " Los roles del sistema no pueden ser renombrados."}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field}
                      value={field.value || ""}
                      placeholder="Describe las responsabilidades y permisos de este rol..."
                      disabled={loading}
                      rows={3}
                    />
                  </FormControl>
                  <FormDescription>
                    Opcional. Ayuda a entender el propósito del rol.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && (
                  <IconLoader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isEditing ? "Actualizar" : "Crear"} Rol
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}