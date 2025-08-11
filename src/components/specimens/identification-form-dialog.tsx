"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { toast } from "sonner"
import { format } from "date-fns"
import { CalendarIcon, Loader2 } from "lucide-react"
import { es } from "date-fns/locale"

import type { Specimen, Identification } from "@/types"
import { addIdentification } from "@/app/actions/specimens"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

const identificationFormSchema = z.object({
  family: z.string()
    .min(1, "La familia es requerida")
    .max(100, "La familia no puede tener más de 100 caracteres"),
  scientificName: z.string()
    .min(1, "El nombre científico es requerido")
    .max(200, "El nombre científico no puede tener más de 200 caracteres"),
  identificationDate: z.date(),
  notes: z.string().optional(),
  isCurrent: z.boolean(),
})

type IdentificationFormValues = z.infer<typeof identificationFormSchema>

interface IdentificationFormDialogProps {
  specimen: Specimen
  identification?: Identification | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function IdentificationFormDialog({
  specimen,
  identification,
  open,
  onOpenChange,
}: IdentificationFormDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const router = useRouter()
  const isEditing = !!identification

  const form = useForm<IdentificationFormValues>({
    resolver: zodResolver(identificationFormSchema),
    defaultValues: {
      family: identification?.family ?? specimen.family,
      scientificName: identification?.scientificName ?? specimen.scientificName,
      identificationDate: identification?.identificationDate 
        ? new Date(identification.identificationDate)
        : new Date(),
      notes: identification?.notes ?? "",
      isCurrent: identification?.isCurrent ?? true,
    },
  })

  React.useEffect(() => {
    if (identification) {
      form.reset({
        family: identification.family,
        scientificName: identification.scientificName,
        identificationDate: new Date(identification.identificationDate),
        notes: identification.notes ?? "",
        isCurrent: identification.isCurrent,
      })
    } else {
      form.reset({
        family: specimen.family,
        scientificName: specimen.scientificName,
        identificationDate: new Date(),
        notes: "",
        isCurrent: true,
      })
    }
  }, [identification, specimen, form])

  const onSubmit = async (values: IdentificationFormValues) => {
    setLoading(true)

    try {
      const result = await addIdentification({
        specimenId: specimen.id,
        family: values.family,
        scientificName: values.scientificName,
        identificationDate: values.identificationDate.toISOString(),
        notes: values.notes || undefined,
        isCurrent: values.isCurrent,
      })

      if (result.success) {
        toast.success(
          isEditing
            ? "Identificación actualizada correctamente"
            : "Identificación agregada correctamente"
        )
        onOpenChange(false)
        form.reset()
        router.refresh()
      } else {
        toast.error(result.error || "Error al guardar la identificación")
      }
    } catch (error) {
      console.error("Error:", error)
      toast.error("Error inesperado al guardar la identificación")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Identificación" : "Nueva Identificación"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Modifica los datos de la identificación."
              : `Agregar una nueva identificación para el espécimen ${specimen.catalogNumber}.`}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="family"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Familia *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="ej: Asteraceae"
                        disabled={loading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="scientificName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre Científico *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="ej: Genus species Author"
                        className="italic"
                        disabled={loading}
                      />
                    </FormControl>
                    <FormDescription>
                      Incluir autor si se conoce
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="identificationDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Fecha de Identificación *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                            disabled={loading}
                          >
                            {field.value ? (
                              format(field.value, "PPP", { locale: es })
                            ) : (
                              <span>Seleccionar fecha</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date > new Date() || date < new Date("1900-01-01")
                          }
                          captionLayout="dropdown"
                          fromYear={1900}
                          toYear={new Date().getFullYear()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isCurrent"
                render={({ field }) => (
                  <FormItem className="flex flex-col justify-end">
                    <div className="flex items-center space-x-2 pb-2">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={loading}
                        />
                      </FormControl>
                      <FormLabel className="text-sm font-normal">
                        Establecer como identificación actual
                      </FormLabel>
                    </div>
                    <FormDescription>
                      Si se marca, esta será la identificación principal del espécimen
                    </FormDescription>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notas</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      value={field.value ?? ""}
                      placeholder="Observaciones adicionales sobre la identificación"
                      disabled={loading}
                      rows={3}
                    />
                  </FormControl>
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
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? "Actualizar" : "Agregar"} Identificación
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}