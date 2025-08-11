"use client"

import * as React from "react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { useRouter, useSearchParams } from "next/navigation"
import {
  IconArrowLeft,
  IconEdit,
  IconTrash,
  IconPrinter,
  IconDownload,
  IconCheck,
  IconX,
  IconClipboard,
  IconLeaf,
  IconMapPin,
  IconCalendar,
  IconUser,
  IconPhoto,
  IconClipboardList,
  IconPlus,
} from "@tabler/icons-react"
import { toast } from "sonner"

import type { Specimen } from "@/types"
import { SPECIMEN_STATUS_LABELS, IMAGE_TYPE_LABELS, LOAN_STATUS_LABELS } from "@/types"
import { deleteSpecimen, verifySpecimen, digitizeSpecimen } from "@/app/actions/specimens"
import { IdentificationFormDialog } from "./identification-form-dialog"
import { LoanFormDialog } from "./loan-form-dialog"
import { ImageUploadDialogOptimized } from "./image-upload-dialog-optimized"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { cn } from "@/lib/utils"

interface SpecimenDetailViewProps {
  specimen: Specimen
}

const statusColors: Record<string, string> = {
  DRAFT: "bg-gray-500",
  IN_REVIEW: "bg-yellow-500",
  PUBLISHED: "bg-green-500",
  ARCHIVED: "bg-slate-500",
}

export function SpecimenDetailView({ specimen }: SpecimenDetailViewProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [identificationDialogOpen, setIdentificationDialogOpen] = React.useState(false)
  const [loanDialogOpen, setLoanDialogOpen] = React.useState(false)
  const [imageDialogOpen, setImageDialogOpen] = React.useState(false)

  // Abrir diálogo basado en parámetro de query
  React.useEffect(() => {
    const dialog = searchParams.get('dialog')
    if (dialog === 'identification') {
      setIdentificationDialogOpen(true)
    } else if (dialog === 'loan') {
      setLoanDialogOpen(true)
    } else if (dialog === 'image') {
      setImageDialogOpen(true)
    }
  }, [searchParams])

  const handleEdit = () => {
    // TODO: Implementar edición
    console.log("Editar espécimen:", specimen.id)
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    const result = await deleteSpecimen(specimen.id)

    if (result.success) {
      toast.success("Espécimen eliminado correctamente")
      router.push("/specimens")
    } else {
      toast.error(result.error || "Error al eliminar el espécimen")
      setIsDeleting(false)
    }
    setDeleteDialogOpen(false)
  }

  const handleVerify = async () => {
    const result = await verifySpecimen(specimen.id)
    if (result.success) {
      toast.success("Espécimen verificado")
      router.refresh()
    } else {
      toast.error(result.error || "Error al verificar el espécimen")
    }
  }

  const handleDigitize = async () => {
    const result = await digitizeSpecimen(specimen.id)
    if (result.success) {
      toast.success("Espécimen marcado como digitalizado")
      router.refresh()
    } else {
      toast.error(result.error || "Error al digitalizar el espécimen")
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleExport = () => {
    // TODO: Implementar exportación
    console.log("Exportar espécimen:", specimen.id)
  }

  const hasActiveLoans = specimen.loans?.some((loan) => loan.status === "ACTIVE")

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/specimens")}
          >
            <IconArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{specimen.catalogNumber}</h1>
            <p className="text-muted-foreground italic">{specimen.scientificName}</p>
          </div>
          <Badge className={cn(statusColors[specimen.status], "text-white")}>
            {SPECIMEN_STATUS_LABELS[specimen.status]}
          </Badge>
          {specimen.isVerified && (
            <Badge variant="outline" className="border-green-600 text-green-600">
              <IconCheck className="mr-1 h-3 w-3" />
              Verificado
            </Badge>
          )}
          {specimen.isDigitized && (
            <Badge variant="outline" className="border-blue-600 text-blue-600">
              <IconClipboard className="mr-1 h-3 w-3" />
              Digitalizado
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!specimen.isVerified && (
            <Button variant="outline" size="sm" onClick={handleVerify}>
              <IconCheck className="mr-2 h-4 w-4" />
              Verificar
            </Button>
          )}
          {!specimen.isDigitized && (
            <Button variant="outline" size="sm" onClick={handleDigitize}>
              <IconClipboard className="mr-2 h-4 w-4" />
              Digitalizar
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <IconPrinter className="mr-2 h-4 w-4" />
            Imprimir
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <IconDownload className="mr-2 h-4 w-4" />
            Exportar
          </Button>
          <Button variant="outline" size="sm" onClick={handleEdit}>
            <IconEdit className="mr-2 h-4 w-4" />
            Editar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDeleteDialogOpen(true)}
            disabled={hasActiveLoans}
          >
            <IconTrash className="mr-2 h-4 w-4" />
            Eliminar
          </Button>
        </div>
      </div>

      {/* Tabs con información detallada */}
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="taxonomy">Taxonomía</TabsTrigger>
          <TabsTrigger value="location">Localidad</TabsTrigger>
          <TabsTrigger value="identifications">Identificaciones</TabsTrigger>
          <TabsTrigger value="loans">Préstamos</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <IconLeaf className="h-4 w-4" />
                  Información Básica
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <p className="text-sm text-muted-foreground">Número de Catálogo</p>
                  <p className="font-medium">{specimen.catalogNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Herbario</p>
                  <p className="font-medium">{specimen.herbarium || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Familia</p>
                  <p className="font-medium">{specimen.family}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Nombre Científico</p>
                  <p className="font-medium italic">{specimen.scientificName}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <IconUser className="h-4 w-4" />
                  Colección
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <p className="text-sm text-muted-foreground">Colector</p>
                  <p className="font-medium">
                    {specimen.collector
                      ? `${specimen.collector.firstName} ${specimen.collector.lastName}`
                      : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Número del Colector</p>
                  <p className="font-medium">
                    {specimen.data?.collectorNumber || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Fecha de Colección</p>
                  <p className="font-medium">
                    {specimen.data?.collectionDate
                      ? format(new Date(specimen.data.collectionDate as string), "PPP", { locale: es })
                      : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Registrado</p>
                  <p className="font-medium">
                    {format(new Date(specimen.createdAt), "PPP", { locale: es })}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <IconPhoto className="h-4 w-4" />
                  Multimedia
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <p className="text-sm text-muted-foreground">Imágenes</p>
                  <p className="font-medium">
                    {specimen.images?.length || 0} archivo(s)
                  </p>
                </div>
                {specimen.images && specimen.images.length > 0 && (
                  <div className="space-y-1">
                    {specimen.images.slice(0, 3).map((image) => (
                      <div key={image.id} className="flex items-center justify-between text-sm">
                        <span className="truncate">{IMAGE_TYPE_LABELS[image.type]}</span>
                        <Button 
                          variant="link" 
                          size="sm" 
                          className="h-auto p-0"
                          onClick={() => window.open(image.url, '_blank')}
                        >
                          Ver
                        </Button>
                      </div>
                    ))}
                    {specimen.images.length > 3 && (
                      <p className="text-sm text-muted-foreground">
                        +{specimen.images.length - 3} más
                      </p>
                    )}
                  </div>
                )}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  onClick={() => setImageDialogOpen(true)}
                >
                  <IconPlus className="mr-2 h-4 w-4" />
                  Agregar Imagen
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Notas y descripción */}
          {(specimen.data?.plantDescription || specimen.data?.fieldNotes || specimen.data?.uses) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Notas y Descripciones</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {specimen.data.plantDescription && (
                  <div>
                    <p className="text-sm font-medium mb-1">Descripción de la Planta</p>
                    <p className="text-sm text-muted-foreground">
                      {specimen.data.plantDescription}
                    </p>
                  </div>
                )}
                {specimen.data.fieldNotes && (
                  <div>
                    <p className="text-sm font-medium mb-1">Notas de Campo</p>
                    <p className="text-sm text-muted-foreground">
                      {specimen.data.fieldNotes}
                    </p>
                  </div>
                )}
                {specimen.data.uses && (
                  <div>
                    <p className="text-sm font-medium mb-1">Usos</p>
                    <p className="text-sm text-muted-foreground">
                      {specimen.data.uses}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="taxonomy" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Información Taxonómica</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-muted-foreground">Reino</p>
                  <p className="font-medium">{specimen.data?.kingdom || "Plantae"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Familia</p>
                  <p className="font-medium">{specimen.family}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Género</p>
                  <p className="font-medium italic">{specimen.data?.genus || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Especie</p>
                  <p className="font-medium italic">{specimen.data?.species || "-"}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-muted-foreground">Subespecie</p>
                  <p className="font-medium italic">{specimen.data?.subspecies || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Autor</p>
                  <p className="font-medium">{specimen.data?.author || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Nombre Común</p>
                  <p className="font-medium">
                    {specimen.data?.vernacularName?.[0] || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Determinado por</p>
                  <p className="font-medium">{specimen.data?.determinedBy || "-"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="location" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IconMapPin className="h-5 w-5" />
                Información de Localidad
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <div>
                    <p className="text-sm text-muted-foreground">País</p>
                    <p className="font-medium">{specimen.data?.country || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Departamento/Estado</p>
                    <p className="font-medium">{specimen.data?.stateProvince || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Municipio</p>
                    <p className="font-medium">{specimen.data?.municipality || "-"}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Coordenadas</p>
                    <p className="font-medium">
                      {specimen.data?.decimalLatitude && specimen.data?.decimalLongitude
                        ? `${specimen.data.decimalLatitude}, ${specimen.data.decimalLongitude}`
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Elevación</p>
                    <p className="font-medium">
                      {specimen.data?.minimumElevationInMeters
                        ? `${specimen.data.minimumElevationInMeters} - ${specimen.data.maximumElevationInMeters || specimen.data.minimumElevationInMeters} m`
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Hábitat</p>
                    <p className="font-medium">{specimen.data?.habitat || "-"}</p>
                  </div>
                </div>
              </div>
              {specimen.data?.locality && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Localidad</p>
                  <p className="font-medium">{specimen.data.locality}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="identifications" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Historial de Identificaciones</CardTitle>
                <Button size="sm" onClick={() => setIdentificationDialogOpen(true)}>
                  <IconPlus className="mr-2 h-4 w-4" />
                  Nueva Identificación
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {specimen.identifications && specimen.identifications.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Familia</TableHead>
                      <TableHead>Nombre Científico</TableHead>
                      <TableHead>Identificador</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Notas</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {specimen.identifications.map((identification) => (
                      <TableRow key={identification.id}>
                        <TableCell>
                          {format(new Date(identification.identificationDate), "dd/MM/yyyy")}
                        </TableCell>
                        <TableCell>{identification.family}</TableCell>
                        <TableCell className="italic">
                          {identification.scientificName}
                        </TableCell>
                        <TableCell>
                          {identification.identifier
                            ? `${identification.identifier.firstName} ${identification.identifier.lastName}`
                            : "-"}
                        </TableCell>
                        <TableCell>
                          {identification.isCurrent ? (
                            <Badge variant="default">Actual</Badge>
                          ) : (
                            <Badge variant="outline">Histórica</Badge>
                          )}
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate">
                          {identification.notes || "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-4">
                  No hay identificaciones registradas
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="loans" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Historial de Préstamos</CardTitle>
                <Button size="sm" disabled={hasActiveLoans} onClick={() => setLoanDialogOpen(true)}>
                  <IconPlus className="mr-2 h-4 w-4" />
                  Nuevo Préstamo
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {specimen.loans && specimen.loans.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha Préstamo</TableHead>
                      <TableHead>Prestatario</TableHead>
                      <TableHead>Institución</TableHead>
                      <TableHead>Propósito</TableHead>
                      <TableHead>Retorno Esperado</TableHead>
                      <TableHead>Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {specimen.loans.map((loan) => (
                      <TableRow key={loan.id}>
                        <TableCell>
                          {format(new Date(loan.loanDate), "dd/MM/yyyy")}
                        </TableCell>
                        <TableCell>{loan.borrowerName}</TableCell>
                        <TableCell>{loan.institution}</TableCell>
                        <TableCell className="max-w-[200px] truncate">
                          {loan.purpose}
                        </TableCell>
                        <TableCell>
                          {format(new Date(loan.expectedReturn), "dd/MM/yyyy")}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={loan.status === "ACTIVE" ? "default" : "outline"}
                          >
                            {LOAN_STATUS_LABELS[loan.status]}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-4">
                  No hay préstamos registrados
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Diálogo para agregar identificación */}
      <IdentificationFormDialog
        specimen={specimen}
        open={identificationDialogOpen}
        onOpenChange={(open) => {
          setIdentificationDialogOpen(open)
          // Limpiar parámetro de query cuando se cierra
          if (!open && searchParams.get('dialog') === 'identification') {
            router.push(`/specimens/${specimen.id}`)
          }
        }}
      />

      {/* Diálogo para gestionar préstamos */}
      <LoanFormDialog
        specimen={specimen}
        open={loanDialogOpen}
        onOpenChange={(open) => {
          setLoanDialogOpen(open)
          // Limpiar parámetro de query cuando se cierra
          if (!open && searchParams.get('dialog') === 'loan') {
            router.push(`/specimens/${specimen.id}`)
          }
        }}
      />

      {/* Diálogo para gestionar imágenes */}
      <ImageUploadDialogOptimized
        specimen={specimen}
        open={imageDialogOpen}
        onOpenChange={(open) => {
          setImageDialogOpen(open)
          // Limpiar parámetro de query cuando se cierra
          if (!open && searchParams.get('dialog') === 'image') {
            router.push(`/specimens/${specimen.id}`)
          }
        }}
      />

      {/* Diálogo de confirmación para eliminar */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente el espécimen{" "}
              <strong>{specimen.catalogNumber}</strong> y todos sus datos asociados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}