"use client"

import * as React from 'react'
import { IconPlus, IconLeaf, IconChartBar, IconFilter, IconDownload } from '@tabler/icons-react'
import type { Specimen, SpecimenStatistics, SpecimenFilters } from '@/types'
import { SpecimensDataTable } from '@/components/specimens/specimens-data-table'
import { SpecimenFormDialog } from '@/components/specimens/specimen-form-dialog'
import { ExportDialog } from '@/components/specimens/export-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface SpecimensClientProps {
  initialSpecimens: Specimen[]
  statistics: SpecimenStatistics
}

export function SpecimensClient({ initialSpecimens, statistics }: SpecimensClientProps) {
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false)
  const [editDialogOpen, setEditDialogOpen] = React.useState(false)
  const [exportDialogOpen, setExportDialogOpen] = React.useState(false)
  const [selectedSpecimen, setSelectedSpecimen] = React.useState<Specimen | null>(null)
  const [filters, setFilters] = React.useState<SpecimenFilters>({})

  const handleEdit = (specimen: Specimen) => {
    setSelectedSpecimen(specimen)
    setEditDialogOpen(true)
  }

  const handleView = (specimen: Specimen) => {
    // Navegar a la vista detallada
    window.location.href = `/specimens/${specimen.id}`
  }

  const handleCreateLoan = (specimen: Specimen) => {
    // Navegar a la vista detallada con parámetro para abrir el diálogo
    window.location.href = `/specimens/${specimen.id}?dialog=loan`
  }

  const handleAddIdentification = (specimen: Specimen) => {
    // Navegar a la vista detallada con parámetro para abrir el diálogo  
    window.location.href = `/specimens/${specimen.id}?dialog=identification`
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      {/* Header con estadísticas */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <IconLeaf className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              Gestión de Especímenes
            </h1>
            <p className="text-sm md:text-base text-muted-foreground">
              Administra la colección del herbario
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setExportDialogOpen(true)}>
            <IconDownload className="mr-2 h-4 w-4" />
            Exportar
          </Button>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <IconPlus className="mr-2 h-4 w-4" />
            Nuevo Espécimen
          </Button>
        </div>
      </div>

      {/* Tarjetas de estadísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Especímenes
            </CardTitle>
            <IconLeaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.total}</div>
            <p className="text-xs text-muted-foreground">
              +{statistics.recentAdditions} en los últimos 30 días
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Verificados
            </CardTitle>
            <IconChartBar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.verified}</div>
            <p className="text-xs text-muted-foreground">
              {statistics.total > 0 
                ? `${Math.round((statistics.verified / statistics.total) * 100)}% del total`
                : '0% del total'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Digitalizados
            </CardTitle>
            <IconChartBar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.digitized}</div>
            <p className="text-xs text-muted-foreground">
              {statistics.total > 0 
                ? `${Math.round((statistics.digitized / statistics.total) * 100)}% del total`
                : '0% del total'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Préstamos Activos
            </CardTitle>
            <IconFilter className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.activeLoans}</div>
            <p className="text-xs text-muted-foreground">
              {statistics.withImages} con imágenes
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top familias */}
      {statistics.byFamily && statistics.byFamily.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Familias más representadas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {statistics.byFamily.slice(0, 10).map((family) => (
                <div
                  key={family.family}
                  className="flex items-center gap-1 rounded-lg border px-2.5 py-1 text-sm"
                >
                  <span className="font-medium">{family.family}</span>
                  <span className="text-muted-foreground">({family.count})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabla de especímenes */}
      <div className="flex-1">
        <SpecimensDataTable
          initialSpecimens={initialSpecimens}
          onEdit={handleEdit}
          onView={handleView}
          onCreateLoan={handleCreateLoan}
          onAddIdentification={handleAddIdentification}
        />
      </div>

      {/* Diálogos */}
      <SpecimenFormDialog
        specimen={null}
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
      
      <SpecimenFormDialog
        specimen={selectedSpecimen}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
      />

      <ExportDialog
        filters={filters}
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
      />
    </div>
  )
}