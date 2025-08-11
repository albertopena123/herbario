"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { 
  IconUpload, 
  IconX, 
  IconPhoto,
  IconTrash
} from "@tabler/icons-react"
import { Loader2 } from "lucide-react"

import type { Specimen, SpecimenImage } from "@/types"
import { IMAGE_TYPE_LABELS, ImageType } from "@/types"
import { deleteSpecimenImage } from "@/app/actions/specimens"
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
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

interface ImageUploadDialogProps {
  specimen: Specimen
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface FileWithMetadata {
  file: File
  id: string
  imageType: ImageType
  uploading: boolean
  uploaded: boolean
  error?: string
  progress?: number
}

// Componente memo para cada item de archivo - evita re-renders innecesarios
const FileItem = React.memo(({ 
  fileData, 
  onTypeChange, 
  onRemove 
}: { 
  fileData: FileWithMetadata
  onTypeChange: (type: ImageType) => void
  onRemove: () => void
}) => {
  // Solo crear preview si es necesario y pequeño
  const [preview, setPreview] = React.useState<string | null>(null)
  
  React.useEffect(() => {
    if (fileData.file.size < 2 * 1024 * 1024 && fileData.file.type.startsWith('image/')) {
      const url = URL.createObjectURL(fileData.file)
      setPreview(url)
      return () => URL.revokeObjectURL(url)
    }
  }, [fileData.file])

  return (
    <div
      className={cn(
        "flex items-center gap-3 p-2 rounded-lg border",
        fileData.uploaded && "bg-green-50 border-green-200",
        fileData.error && "bg-red-50 border-red-200"
      )}
    >
      {preview ? (
        <img
          src={preview}
          alt={fileData.file.name}
          className="h-10 w-10 object-cover rounded flex-shrink-0"
        />
      ) : (
        <div className="h-10 w-10 flex items-center justify-center bg-gray-100 rounded flex-shrink-0">
          <IconPhoto className="h-5 w-5 text-gray-400" />
        </div>
      )}
      
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate" title={fileData.file.name}>
          {fileData.file.name.length > 25 
            ? `${fileData.file.name.substring(0, 15)}...${fileData.file.name.substring(fileData.file.name.lastIndexOf('.'))}`
            : fileData.file.name}
        </p>
        <p className="text-xs text-gray-500">
          {(fileData.file.size / 1024 / 1024).toFixed(2)} MB
        </p>
        {fileData.uploading && fileData.progress !== undefined && (
          <Progress value={fileData.progress} className="h-1 mt-1" />
        )}
        {fileData.error && (
          <p className="text-xs text-red-600 truncate" title={fileData.error}>
            {fileData.error}
          </p>
        )}
      </div>

      <Select
        value={fileData.imageType}
        onValueChange={onTypeChange}
        disabled={fileData.uploading || fileData.uploaded}
      >
        <SelectTrigger className="w-[110px] flex-shrink-0 h-8 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(IMAGE_TYPE_LABELS).map(([value, label]) => (
            <SelectItem key={value} value={value} className="text-xs">
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {!fileData.uploading && !fileData.uploaded && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={onRemove}
        >
          <IconX className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
})

FileItem.displayName = 'FileItem'

export function ImageUploadDialogOptimized({
  specimen,
  open,
  onOpenChange,
}: ImageUploadDialogProps) {
  const [files, setFiles] = React.useState<FileWithMetadata[]>([])
  const [uploading, setUploading] = React.useState(false)
  const [dragActive, setDragActive] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const router = useRouter()

  // Limpiar al cerrar
  React.useEffect(() => {
    if (!open) {
      setFiles([])
    }
  }, [open])

  const handleDrag = React.useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = React.useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    const droppedFiles = Array.from(e.dataTransfer.files)
    handleFiles(droppedFiles)
  }, [])

  const handleFileSelect = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files)
      handleFiles(selectedFiles)
    }
  }, [])

  const handleFiles = React.useCallback((newFiles: File[]) => {
    const imageFiles = newFiles
      .filter(file => file.type.startsWith('image/'))
      .map(file => ({
        file,
        id: Math.random().toString(36).substring(7),
        imageType: ImageType.SPECIMEN,
        uploading: false,
        uploaded: false,
      }))

    if (imageFiles.length !== newFiles.length) {
      toast.warning("Solo se permiten archivos de imagen")
    }

    setFiles(prev => [...prev, ...imageFiles])
  }, [])

  const updateFileType = React.useCallback((id: string, type: ImageType) => {
    setFiles(prev => prev.map(f => 
      f.id === id ? { ...f, imageType: type } : f
    ))
  }, [])

  const removeFile = React.useCallback((id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id))
  }, [])

  const handleUpload = async () => {
    if (files.length === 0) return

    setUploading(true)
    let successCount = 0
    let errorCount = 0

    // Procesar de a uno para no saturar
    for (const fileData of files) {
      if (fileData.uploaded) continue

      // Actualizar progreso
      setFiles(prev => prev.map(f => 
        f.id === fileData.id 
          ? { ...f, uploading: true, progress: 0 } 
          : f
      ))

      try {
        const formData = new FormData()
        formData.append('file', fileData.file)
        formData.append('specimenId', specimen.id)
        formData.append('imageType', fileData.imageType)

        // Actualizar progreso
        setFiles(prev => prev.map(f => 
          f.id === fileData.id 
            ? { ...f, progress: 50 } 
            : f
        ))

        const response = await fetch('/api/specimens/upload', {
          method: 'POST',
          body: formData
        })

        const result = await response.json()

        if (result.success) {
          successCount++
          setFiles(prev => prev.map(f => 
            f.id === fileData.id 
              ? { ...f, uploaded: true, uploading: false, progress: 100 } 
              : f
          ))
        } else {
          errorCount++
          setFiles(prev => prev.map(f => 
            f.id === fileData.id 
              ? { ...f, error: result.error, uploading: false } 
              : f
          ))
        }
      } catch (error) {
        errorCount++
        setFiles(prev => prev.map(f => 
          f.id === fileData.id 
            ? { ...f, error: "Error al cargar", uploading: false } 
            : f
        ))
      }
    }

    setUploading(false)

    if (successCount > 0) {
      toast.success(`${successCount} imagen(es) cargada(s)`)
      router.refresh()
      
      if (errorCount === 0) {
        setTimeout(() => onOpenChange(false), 1500)
      }
    }

    if (errorCount > 0) {
      toast.error(`${errorCount} imagen(es) con error`)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Cargar Imágenes</DialogTitle>
          <DialogDescription>
            Espécimen: {specimen.catalogNumber}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Área de carga */}
          <div
            className={cn(
              "border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer",
              dragActive ? "border-primary bg-primary/5" : "border-gray-300",
              "hover:border-primary hover:bg-primary/5"
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <IconUpload className="mx-auto h-10 w-10 text-gray-400" />
            <p className="mt-2 text-sm text-gray-600">
              Arrastra imágenes o haz clic para seleccionar
            </p>
            <p className="text-xs text-gray-500 mt-1">
              JPG, PNG, GIF, WEBP (máx. 10MB)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* Lista de archivos - scroll nativo más rápido */}
          {files.length > 0 && (
            <div className="space-y-2">
              <Label>Archivos ({files.length})</Label>
              <div className="max-h-[300px] overflow-y-auto border rounded-lg p-3 space-y-2">
                {files.map((fileData) => (
                  <FileItem
                    key={fileData.id}
                    fileData={fileData}
                    onTypeChange={(type) => updateFileType(fileData.id, type)}
                    onRemove={() => removeFile(fileData.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={uploading}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleUpload}
            disabled={files.length === 0 || uploading}
          >
            {uploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Cargar ({files.filter(f => !f.uploaded).length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}