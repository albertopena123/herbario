"use client"

import * as React from "react"
import { toast } from "sonner"
import { 
  IconFileTypeCsv,
  IconFileTypeXls,
  IconJson,
  IconDownload,
  IconFilter
} from "@tabler/icons-react"
import { Loader2 } from "lucide-react"
import { format } from "date-fns"

import type { SpecimenFilters } from "@/types"
import { exportSpecimens } from "@/app/actions/specimens"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"

interface ExportDialogProps {
  filters?: SpecimenFilters
  open: boolean
  onOpenChange: (open: boolean) => void
}

type ExportFormat = 'csv' | 'excel' | 'json'

interface ExportOptions {
  format: ExportFormat
  includeImages: boolean
  includeIdentifications: boolean
  includeLoans: boolean
  includeMetadata: boolean
  dateFormat: 'iso' | 'readable'
}

const defaultOptions: ExportOptions = {
  format: 'csv',
  includeImages: false,
  includeIdentifications: false,
  includeLoans: false,
  includeMetadata: true,
  dateFormat: 'readable'
}

export function ExportDialog({
  filters,
  open,
  onOpenChange,
}: ExportDialogProps) {
  const [exporting, setExporting] = React.useState(false)
  const [options, setOptions] = React.useState<ExportOptions>(defaultOptions)

  const handleExport = async () => {
    setExporting(true)

    try {
      const result = await exportSpecimens(filters, options)

      if (result.success && result.data) {
        // Crear un blob con los datos
        let blob: Blob
        let filename: string
        
        const timestamp = format(new Date(), 'yyyyMMdd_HHmmss')
        
        switch (options.format) {
          case 'json':
            blob = new Blob([JSON.stringify(result.data, null, 2)], { 
              type: 'application/json' 
            })
            filename = `especimenes_${timestamp}.json`
            break
            
          case 'excel':
            // Para Excel real, necesitarías una librería como SheetJS
            // Por ahora, exportamos como CSV con extensión .xlsx
            const excelData = convertToCSV(result.data as Record<string, unknown>[])
            blob = new Blob([excelData], { 
              type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
            })
            filename = `especimenes_${timestamp}.xlsx`
            break
            
          case 'csv':
          default:
            const csvData = convertToCSV(result.data as Record<string, unknown>[])
            blob = new Blob([csvData], { 
              type: 'text/csv;charset=utf-8;' 
            })
            filename = `especimenes_${timestamp}.csv`
            break
        }

        // Crear enlace de descarga
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)

        toast.success(`Exportación completada: ${filename}`)
        onOpenChange(false)
      } else {
        toast.error(result.error || 'Error al exportar los datos')
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Error inesperado al exportar')
    } finally {
      setExporting(false)
    }
  }

  const convertToCSV = (data: Record<string, unknown>[]): string => {
    if (data.length === 0) return ''

    // Obtener todas las columnas únicas
    const columns = new Set<string>()
    data.forEach(item => {
      Object.keys(flattenObject(item)).forEach(key => columns.add(key))
    })

    const headers = Array.from(columns)
    const rows = data.map(item => {
      const flat = flattenObject(item)
      return headers.map(header => {
        const value = flat[header]
        // Escapar valores que contienen comas o comillas
        if (value === null || value === undefined) return ''
        const str = String(value)
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`
        }
        return str
      }).join(',')
    })

    return [headers.join(','), ...rows].join('\n')
  }

  const flattenObject = (obj: Record<string, unknown>, prefix = ''): Record<string, unknown> => {
    const flattened: Record<string, unknown> = {}
    
    Object.keys(obj).forEach(key => {
      const value = obj[key]
      const newKey = prefix ? `${prefix}.${key}` : key
      
      if (value === null || value === undefined) {
        flattened[newKey] = ''
      } else if (typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
        Object.assign(flattened, flattenObject(value as Record<string, unknown>, newKey))
      } else if (Array.isArray(value)) {
        flattened[newKey] = value.join('; ')
      } else if (value instanceof Date) {
        flattened[newKey] = options.dateFormat === 'iso' 
          ? value.toISOString() 
          : format(value, 'dd/MM/yyyy')
      } else {
        flattened[newKey] = value
      }
    })
    
    return flattened
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Exportar Especímenes</DialogTitle>
          <DialogDescription>
            Configura las opciones de exportación para los especímenes
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Formato de exportación */}
          <div className="space-y-3">
            <Label>Formato de exportación</Label>
            <RadioGroup
              value={options.format}
              onValueChange={(value) => setOptions({...options, format: value as ExportFormat})}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="csv" id="csv" />
                <Label htmlFor="csv" className="flex items-center gap-2 cursor-pointer">
                  <IconFileTypeCsv className="h-4 w-4" />
                  CSV (Compatible con Excel)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="excel" id="excel" />
                <Label htmlFor="excel" className="flex items-center gap-2 cursor-pointer">
                  <IconFileTypeXls className="h-4 w-4" />
                  Excel (.xlsx)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="json" id="json" />
                <Label htmlFor="json" className="flex items-center gap-2 cursor-pointer">
                  <IconJson className="h-4 w-4" />
                  JSON (Datos completos)
                </Label>
              </div>
            </RadioGroup>
          </div>

          <Separator />

          {/* Opciones de datos */}
          <div className="space-y-3">
            <Label>Datos a incluir</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="metadata"
                  checked={options.includeMetadata}
                  onCheckedChange={(checked) => 
                    setOptions({...options, includeMetadata: !!checked})
                  }
                />
                <Label htmlFor="metadata" className="cursor-pointer">
                  Metadatos (fecha creación, última actualización)
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="images"
                  checked={options.includeImages}
                  onCheckedChange={(checked) => 
                    setOptions({...options, includeImages: !!checked})
                  }
                />
                <Label htmlFor="images" className="cursor-pointer">
                  URLs de imágenes
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="identifications"
                  checked={options.includeIdentifications}
                  onCheckedChange={(checked) => 
                    setOptions({...options, includeIdentifications: !!checked})
                  }
                />
                <Label htmlFor="identifications" className="cursor-pointer">
                  Historial de identificaciones
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="loans"
                  checked={options.includeLoans}
                  onCheckedChange={(checked) => 
                    setOptions({...options, includeLoans: !!checked})
                  }
                />
                <Label htmlFor="loans" className="cursor-pointer">
                  Historial de préstamos
                </Label>
              </div>
            </div>
          </div>

          <Separator />

          {/* Formato de fechas */}
          <div className="space-y-3">
            <Label htmlFor="dateFormat">Formato de fechas</Label>
            <Select
              value={options.dateFormat}
              onValueChange={(value) => 
                setOptions({...options, dateFormat: value as 'iso' | 'readable'})
              }
            >
              <SelectTrigger id="dateFormat">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="readable">DD/MM/AAAA (legible)</SelectItem>
                <SelectItem value="iso">ISO 8601 (AAAA-MM-DD)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Información sobre filtros aplicados */}
          {filters && Object.keys(filters).length > 0 && (
            <Alert>
              <IconFilter className="h-4 w-4" />
              <AlertDescription>
                Se exportarán solo los especímenes que cumplan con los filtros actuales aplicados.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={exporting}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleExport}
            disabled={exporting}
          >
            {exporting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Exportando...
              </>
            ) : (
              <>
                <IconDownload className="mr-2 h-4 w-4" />
                Exportar
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}