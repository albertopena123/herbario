"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { 
  IconUpload, 
  IconX, 
  IconPhoto,
  IconTag,
  IconFile,
  IconEye,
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
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"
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

interface ImageUploadDialogProps {
  specimen: Specimen
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface FileWithPreview extends File {
  preview?: string
  uploading?: boolean
  uploaded?: boolean
  error?: string
  progress?: number
  imageType?: ImageType
}

export function ImageUploadDialog({
  specimen,
  open,
  onOpenChange,
}: ImageUploadDialogProps) {
  const [files, setFiles] = React.useState<FileWithPreview[]>([])
  const [uploading, setUploading] = React.useState(false)
  const [dragActive, setDragActive] = React.useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)
  const [imageToDelete, setImageToDelete] = React.useState<SpecimenImage | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const router = useRouter()

  // Limpiar previews cuando se cierra el diálogo
  React.useEffect(() => {
    if (!open) {
      // Usar callback para acceder al estado actual de files
      setFiles(prevFiles => {
        // Limpiar las URLs de preview
        prevFiles.forEach(file => {
          if (file.preview) {
            URL.revokeObjectURL(file.preview)
          }
        })
        // Retornar array vacío para limpiar el estado
        return []
      })
    }
  }, [open])

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const droppedFiles = Array.from(e.dataTransfer.files)
    handleFiles(droppedFiles)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files)
      handleFiles(selectedFiles)
    }
  }

  const handleFiles = (newFiles: File[]) => {
    const imageFiles = newFiles.filter(file => 
      file.type.startsWith('image/')
    ).map(file => {
      const fileWithPreview = file as FileWithPreview
      // Solo crear preview para archivos pequeños (menos de 5MB)
      if (file.size < 5 * 1024 * 1024) {
        fileWithPreview.preview = URL.createObjectURL(file)
      }
      fileWithPreview.imageType = ImageType.SPECIMEN // Tipo por defecto
      return fileWithPreview
    })

    if (imageFiles.length !== newFiles.length) {
      toast.warning("Solo se permiten archivos de imagen")
    }

    setFiles(prev => [...prev, ...imageFiles])
  }

  const removeFile = (index: number) => {
    setFiles(prev => {
      const newFiles = [...prev]
      const file = newFiles[index]
      if (file.preview) {
        URL.revokeObjectURL(file.preview)
      }
      newFiles.splice(index, 1)
      return newFiles
    })
  }

  const updateFileType = (index: number, type: ImageType) => {
    setFiles(prev => {
      const newFiles = [...prev]
      newFiles[index].imageType = type
      return newFiles
    })
  }

  const handleUpload = async () => {
    if (files.length === 0) return

    setUploading(true)
    let successCount = 0
    let errorCount = 0

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      
      // Actualizar estado del archivo
      setFiles(prev => {
        const newFiles = [...prev]
        newFiles[i].uploading = true
        newFiles[i].progress = 0
        return newFiles
      })

      try {
        // Crear FormData para enviar el archivo
        const formData = new FormData()
        formData.append('file', file)
        formData.append('specimenId', specimen.id)
        formData.append('imageType', file.imageType || ImageType.SPECIMEN)
        
        // Simular progreso
        setFiles(prev => {
          const newFiles = [...prev]
          newFiles[i].progress = 50
          return newFiles
        })

        // Enviar a la API
        const response = await fetch('/api/specimens/upload', {
          method: 'POST',
          body: formData
        })

        const result = await response.json()

        if (result.success) {
          successCount++
          setFiles(prev => {
            const newFiles = [...prev]
            newFiles[i].uploaded = true
            newFiles[i].uploading = false
            newFiles[i].progress = 100
            return newFiles
          })
        } else {
          errorCount++
          setFiles(prev => {
            const newFiles = [...prev]
            newFiles[i].error = result.error
            newFiles[i].uploading = false
            return newFiles
          })
        }
      } catch (error) {
        errorCount++
        setFiles(prev => {
          const newFiles = [...prev]
          newFiles[i].error = "Error al cargar la imagen"
          newFiles[i].uploading = false
          return newFiles
        })
      }
    }

    setUploading(false)

    if (successCount > 0) {
      toast.success(`${successCount} imagen(es) cargada(s) correctamente`)
      router.refresh()
      
      // Cerrar diálogo si todas se cargaron exitosamente
      if (errorCount === 0) {
        setTimeout(() => {
          onOpenChange(false)
        }, 1500)
      }
    }

    if (errorCount > 0) {
      toast.error(`${errorCount} imagen(es) no se pudieron cargar`)
    }
  }

  const handleDeleteImage = async () => {
    if (!imageToDelete) return

    const result = await deleteSpecimenImage(imageToDelete.id)
    
    if (result.success) {
      toast.success("Imagen eliminada correctamente")
      router.refresh()
    } else {
      toast.error(result.error || "Error al eliminar la imagen")
    }
    
    setDeleteDialogOpen(false)
    setImageToDelete(null)
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Gestionar Imágenes</DialogTitle>
            <DialogDescription>
              Cargar y gestionar imágenes del espécimen {specimen.catalogNumber}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Área de carga */}
            <div
              className={cn(
                "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                dragActive ? "border-primary bg-primary/5" : "border-gray-300",
                "hover:border-primary hover:bg-primary/5"
              )}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <IconUpload className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm text-gray-600">
                Arrastra y suelta imágenes aquí o haz clic para seleccionar
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Formatos soportados: JPG, PNG, GIF, WEBP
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

            {/* Lista de archivos a cargar */}
            {files.length > 0 && (
              <div className="space-y-2">
                <Label>Archivos seleccionados ({files.length})</Label>
                <ScrollArea className="h-[200px] w-full rounded-md border">
                  <div className="space-y-2 p-4">
                    {files.map((file, index) => (
                      <div
                        key={index}
                        className={cn(
                          "flex items-center gap-3 p-2 rounded-lg border overflow-hidden",
                          file.uploaded && "bg-green-50 border-green-200",
                          file.error && "bg-red-50 border-red-200"
                        )}
                      >
                        {file.preview ? (
                          <img
                            src={file.preview}
                            alt={file.name}
                            className="h-12 w-12 object-cover rounded flex-shrink-0"
                            loading="lazy"
                          />
                        ) : (
                          <div className="h-12 w-12 flex items-center justify-center bg-gray-100 rounded flex-shrink-0">
                            <IconPhoto className="h-6 w-6 text-gray-400" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0 overflow-hidden">
                          <p className="text-sm font-medium truncate" title={file.name}>
                            {file.name.length > 30 
                              ? `${file.name.substring(0, 20)}...${file.name.substring(file.name.lastIndexOf('.'))}`
                              : file.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                          {file.uploading && file.progress !== undefined && (
                            <Progress value={file.progress} className="h-1 mt-1" />
                          )}
                          {file.error && (
                            <p className="text-xs text-red-600 truncate" title={file.error}>{file.error}</p>
                          )}
                        </div>
                        <Select
                          value={file.imageType}
                          onValueChange={(value) => updateFileType(index, value as ImageType)}
                          disabled={file.uploading || file.uploaded}
                        >
                          <SelectTrigger className="w-[120px] flex-shrink-0">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(IMAGE_TYPE_LABELS).map(([value, label]) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {!file.uploading && !file.uploaded && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation()
                              removeFile(index)
                            }}
                          >
                            <IconX className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )}

            {/* Imágenes existentes */}
            {specimen.images && specimen.images.length > 0 && (
              <div className="space-y-2">
                <Label>Imágenes existentes ({specimen.images.length})</Label>
                <ScrollArea className="h-[150px] w-full rounded-md border p-4">
                  <div className="grid grid-cols-4 gap-3">
                    {specimen.images.map((image) => (
                      <div
                        key={image.id}
                        className="relative group rounded-lg overflow-hidden border"
                      >
                        <img
                          src={image.thumbnailUrl || image.url}
                          alt={IMAGE_TYPE_LABELS[image.type]}
                          className="w-full h-24 object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <Button
                            variant="secondary"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => window.open(image.url, '_blank')}
                          >
                            <IconEye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="secondary"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => {
                              setImageToDelete(image)
                              setDeleteDialogOpen(true)
                            }}
                          >
                            <IconTrash className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-1 text-center">
                          {IMAGE_TYPE_LABELS[image.type]}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={uploading}
            >
              Cerrar
            </Button>
            <Button
              onClick={handleUpload}
              disabled={files.length === 0 || uploading}
            >
              {uploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Cargar {files.length} imagen(es)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo de confirmación para eliminar imagen */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar imagen?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La imagen será eliminada permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteImage}
              className="bg-red-600 hover:bg-red-700"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}