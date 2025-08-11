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

import type { Specimen, SpecimenFormInput } from "@/types"
import { SpecimenStatus, SPECIMEN_STATUS_LABELS } from "@/types"
import { createSpecimen, updateSpecimen } from "@/app/actions/specimens"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

const specimenFormSchema = z.object({
  catalogNumber: z.string()
    .min(1, "El número de catálogo es requerido")
    .max(50, "El número de catálogo no puede tener más de 50 caracteres"),
  herbarium: z.string().optional().nullable(),
  family: z.string()
    .min(1, "La familia es requerida")
    .max(100, "La familia no puede tener más de 100 caracteres"),
  scientificName: z.string()
    .min(1, "El nombre científico es requerido")
    .max(200, "El nombre científico no puede tener más de 200 caracteres"),
  status: z.nativeEnum(SpecimenStatus).optional(),
  isVerified: z.boolean().optional(),
  isDigitized: z.boolean().optional(),
  // Datos adicionales
  collectionDate: z.date().optional(),
  collectorNumber: z.string().optional(),
  country: z.string().optional(),
  stateProvince: z.string().optional(),
  locality: z.string().optional(),
  decimalLatitude: z.number().optional(),
  decimalLongitude: z.number().optional(),
  minimumElevationInMeters: z.number().optional(),
  maximumElevationInMeters: z.number().optional(),
  habitat: z.string().optional(),
  plantDescription: z.string().optional(),
  fieldNotes: z.string().optional(),
  vernacularName: z.string().optional(),
  uses: z.string().optional(),
})

type SpecimenFormValues = z.infer<typeof specimenFormSchema>

interface SpecimenFormDialogProps {
  specimen?: Specimen | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SpecimenFormDialog({
  specimen,
  open,
  onOpenChange,
}: SpecimenFormDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const router = useRouter()
  const isEditing = !!specimen

  const form = useForm<SpecimenFormValues>({
    resolver: zodResolver(specimenFormSchema),
    defaultValues: {
      catalogNumber: specimen?.catalogNumber ?? "",
      herbarium: specimen?.herbarium ?? "",
      family: specimen?.family ?? "",
      scientificName: specimen?.scientificName ?? "",
      status: specimen?.status ?? SpecimenStatus.DRAFT,
      isVerified: specimen?.isVerified ?? false,
      isDigitized: specimen?.isDigitized ?? false,
      // Extraer datos adicionales del JSON
      collectionDate: specimen?.data?.collectionDate 
        ? new Date(specimen.data.collectionDate as string) 
        : undefined,
      collectorNumber: (specimen?.data?.collectorNumber as string) ?? "",
      country: (specimen?.data?.country as string) ?? "",
      stateProvince: (specimen?.data?.stateProvince as string) ?? "",
      locality: (specimen?.data?.locality as string) ?? "",
      decimalLatitude: specimen?.data?.decimalLatitude as number,
      decimalLongitude: specimen?.data?.decimalLongitude as number,
      minimumElevationInMeters: specimen?.data?.minimumElevationInMeters as number,
      maximumElevationInMeters: specimen?.data?.maximumElevationInMeters as number,
      habitat: (specimen?.data?.habitat as string) ?? "",
      plantDescription: (specimen?.data?.plantDescription as string) ?? "",
      fieldNotes: (specimen?.data?.fieldNotes as string) ?? "",
      vernacularName: (specimen?.data?.vernacularName?.[0] as string) ?? "",
      uses: (specimen?.data?.uses as string) ?? "",
    },
  })

  React.useEffect(() => {
    if (specimen) {
      form.reset({
        catalogNumber: specimen.catalogNumber,
        herbarium: specimen.herbarium ?? "",
        family: specimen.family,
        scientificName: specimen.scientificName,
        status: specimen.status,
        isVerified: specimen.isVerified,
        isDigitized: specimen.isDigitized,
        // Datos adicionales
        collectionDate: specimen.data?.collectionDate 
          ? new Date(specimen.data.collectionDate as string) 
          : undefined,
        collectorNumber: (specimen.data?.collectorNumber as string) ?? "",
        country: (specimen.data?.country as string) ?? "",
        stateProvince: (specimen.data?.stateProvince as string) ?? "",
        locality: (specimen.data?.locality as string) ?? "",
        decimalLatitude: specimen.data?.decimalLatitude as number,
        decimalLongitude: specimen.data?.decimalLongitude as number,
        minimumElevationInMeters: specimen.data?.minimumElevationInMeters as number,
        maximumElevationInMeters: specimen.data?.maximumElevationInMeters as number,
        habitat: (specimen.data?.habitat as string) ?? "",
        plantDescription: (specimen.data?.plantDescription as string) ?? "",
        fieldNotes: (specimen.data?.fieldNotes as string) ?? "",
        vernacularName: (specimen.data?.vernacularName?.[0] as string) ?? "",
        uses: (specimen.data?.uses as string) ?? "",
      })
    } else {
      form.reset({
        catalogNumber: "",
        herbarium: "",
        family: "",
        scientificName: "",
        status: SpecimenStatus.DRAFT,
        isVerified: false,
        isDigitized: false,
        collectorNumber: "",
        country: "",
        stateProvince: "",
        locality: "",
        decimalLatitude: undefined,
        decimalLongitude: undefined,
        minimumElevationInMeters: undefined,
        maximumElevationInMeters: undefined,
        habitat: "",
        plantDescription: "",
        fieldNotes: "",
        vernacularName: "",
        uses: "",
      })
    }
  }, [specimen, form])

  const onSubmit = async (values: SpecimenFormValues) => {
    setLoading(true)

    try {
      // Construir el objeto data con todos los campos adicionales
      const specimenData: SpecimenFormInput = {
        catalogNumber: values.catalogNumber,
        herbarium: values.herbarium || undefined,
        family: values.family,
        scientificName: values.scientificName,
        status: values.status as SpecimenStatus | undefined,
        isVerified: values.isVerified,
        isDigitized: values.isDigitized,
        data: {
          collectionDate: values.collectionDate?.toISOString(),
          collectorNumber: values.collectorNumber,
          country: values.country,
          stateProvince: values.stateProvince,
          locality: values.locality,
          decimalLatitude: values.decimalLatitude,
          decimalLongitude: values.decimalLongitude,
          minimumElevationInMeters: values.minimumElevationInMeters,
          maximumElevationInMeters: values.maximumElevationInMeters,
          habitat: values.habitat,
          plantDescription: values.plantDescription,
          fieldNotes: values.fieldNotes,
          vernacularName: values.vernacularName ? [values.vernacularName] : undefined,
          uses: values.uses,
        },
      }

      let result

      if (isEditing && specimen) {
        result = await updateSpecimen(specimen.id, specimenData)
      } else {
        result = await createSpecimen(specimenData)
      }

      if (result.success) {
        toast.success(
          isEditing
            ? "Espécimen actualizado correctamente"
            : "Espécimen creado correctamente"
        )
        onOpenChange(false)
        form.reset()
        router.refresh()
      } else {
        toast.error(result.error || "Error al guardar el espécimen")
      }
    } catch (error) {
      console.error("Error:", error)
      toast.error("Error inesperado al guardar el espécimen")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Espécimen" : "Nuevo Espécimen"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Modifica los datos del espécimen."
              : "Registra un nuevo espécimen en el herbario."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <ScrollArea className="h-[60vh] pr-4">
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="basic">Datos Básicos</TabsTrigger>
                  <TabsTrigger value="taxonomy">Taxonomía</TabsTrigger>
                  <TabsTrigger value="location">Localidad</TabsTrigger>
                  <TabsTrigger value="ecology">Ecología</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="catalogNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Número de Catálogo *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="ej: HBG-001234"
                              disabled={loading || isEditing}
                            />
                          </FormControl>
                          <FormDescription>
                            Identificador único del espécimen
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="herbarium"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Herbario</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              placeholder="ej: USM"
                              disabled={loading}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="collectionDate"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Fecha de Colección</FormLabel>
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
                                defaultMonth={field.value || new Date()}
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
                      name="collectorNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Número del Colector</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              placeholder="ej: JD-2024-001"
                              disabled={loading}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Estado</FormLabel>
                          <Select
                            disabled={loading}
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar estado" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(SPECIMEN_STATUS_LABELS).map(([value, label]) => (
                                <SelectItem key={value} value={value}>
                                  {label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-2">
                      <FormLabel>Verificación</FormLabel>
                      <div className="flex items-center space-x-4">
                        <FormField
                          control={form.control}
                          name="isVerified"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                  disabled={loading}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                Verificado
                              </FormLabel>
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="isDigitized"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                  disabled={loading}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                Digitalizado
                              </FormLabel>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="taxonomy" className="space-y-4">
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
                      name="vernacularName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre Común</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              placeholder="ej: Girasol"
                              disabled={loading}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="uses"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Usos</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              placeholder="ej: Medicinal, ornamental"
                              disabled={loading}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="location" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>País</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              placeholder="ej: Perú"
                              disabled={loading}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="stateProvince"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Departamento/Provincia</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              placeholder="ej: Lima"
                              disabled={loading}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="locality"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Localidad</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            value={field.value ?? ""}
                            placeholder="Descripción detallada de la localidad"
                            disabled={loading}
                            rows={2}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="decimalLatitude"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Latitud</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              type="number"
                              step="0.000001"
                              placeholder="ej: -12.046374"
                              disabled={loading}
                              onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="decimalLongitude"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Longitud</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              type="number"
                              step="0.000001"
                              placeholder="ej: -77.042793"
                              disabled={loading}
                              onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="minimumElevationInMeters"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Elevación Mínima (m)</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              type="number"
                              placeholder="ej: 2000"
                              disabled={loading}
                              onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="maximumElevationInMeters"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Elevación Máxima (m)</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={field.value ?? ""}
                              type="number"
                              placeholder="ej: 2500"
                              disabled={loading}
                              onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="ecology" className="space-y-4">
                  <FormField
                    control={form.control}
                    name="habitat"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hábitat</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            value={field.value ?? ""}
                            placeholder="Descripción del hábitat"
                            disabled={loading}
                            rows={3}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="plantDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descripción de la Planta</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            value={field.value ?? ""}
                            placeholder="Características morfológicas, altura, color de flores, etc."
                            disabled={loading}
                            rows={3}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="fieldNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notas de Campo</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            value={field.value ?? ""}
                            placeholder="Observaciones adicionales"
                            disabled={loading}
                            rows={3}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </TabsContent>
              </Tabs>
            </ScrollArea>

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
                {isEditing ? "Actualizar" : "Crear"} Espécimen
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}