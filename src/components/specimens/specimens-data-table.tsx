"use client"

import * as React from "react"
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconDotsVertical,
  IconEdit,
  IconTrash,
  IconLayoutColumns,
  IconPlus,
  IconSearch,
  IconFilter,
  IconDownload,
  IconEye,
  IconCheck,
  IconX,
  IconPhoto,
  IconClipboard,
  IconLeaf,
  IconCircleCheck,
  IconClock,
  IconArchive,
  IconFileText,
} from "@tabler/icons-react"
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import type { Specimen, SpecimenStatus, SpecimenFilters } from "@/types"
import { SPECIMEN_STATUS_LABELS } from "@/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { deleteSpecimen, updateSpecimenStatus, verifySpecimen, digitizeSpecimen } from "@/app/actions/specimens"

interface SpecimensDataTableProps {
  initialSpecimens: Specimen[]
  onEdit?: (specimen: Specimen) => void
  onView?: (specimen: Specimen) => void
  onCreateLoan?: (specimen: Specimen) => void
  onAddIdentification?: (specimen: Specimen) => void
}

const statusIcons: Record<SpecimenStatus, React.ElementType> = {
  DRAFT: IconFileText,
  IN_REVIEW: IconClock,
  PUBLISHED: IconCircleCheck,
  ARCHIVED: IconArchive,
}

const statusColors: Record<SpecimenStatus, string> = {
  DRAFT: "bg-gray-500",
  IN_REVIEW: "bg-yellow-500",
  PUBLISHED: "bg-green-500",
  ARCHIVED: "bg-slate-500",
}

export function SpecimensDataTable({
  initialSpecimens,
  onEdit,
  onView,
  onCreateLoan,
  onAddIdentification,
}: SpecimensDataTableProps) {
  const [specimens, setSpecimens] = React.useState(initialSpecimens)
  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  })
  const [globalFilter, setGlobalFilter] = React.useState("")
  const router = useRouter()

  const handleDelete = async (specimenId: string, catalogNumber: string) => {
    if (!confirm(`¿Estás seguro de eliminar el espécimen "${catalogNumber}"?`)) {
      return
    }

    const result = await deleteSpecimen(specimenId)

    if (result.success) {
      toast.success("Espécimen eliminado correctamente")
      setSpecimens(specimens.filter((s) => s.id !== specimenId))
      router.refresh()
    } else {
      toast.error(result.error || "Error al eliminar el espécimen")
    }
  }

  const handleStatusChange = async (specimenId: string, newStatus: SpecimenStatus) => {
    const result = await updateSpecimenStatus(specimenId, newStatus)

    if (result.success) {
      toast.success(`Estado actualizado a ${SPECIMEN_STATUS_LABELS[newStatus]}`)
      setSpecimens(
        specimens.map((s) =>
          s.id === specimenId ? { ...s, status: newStatus } : s
        )
      )
      router.refresh()
    } else {
      toast.error(result.error || "Error al actualizar el estado")
    }
  }

  const handleVerify = async (specimenId: string) => {
    const result = await verifySpecimen(specimenId)

    if (result.success) {
      toast.success("Espécimen verificado")
      setSpecimens(
        specimens.map((s) =>
          s.id === specimenId ? { ...s, isVerified: true } : s
        )
      )
      router.refresh()
    } else {
      toast.error(result.error || "Error al verificar el espécimen")
    }
  }

  const handleDigitize = async (specimenId: string) => {
    const result = await digitizeSpecimen(specimenId)

    if (result.success) {
      toast.success("Espécimen marcado como digitalizado")
      setSpecimens(
        specimens.map((s) =>
          s.id === specimenId ? { ...s, isDigitized: true } : s
        )
      )
      router.refresh()
    } else {
      toast.error(result.error || "Error al digitalizar el espécimen")
    }
  }

  const columns: ColumnDef<Specimen>[] = React.useMemo(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Seleccionar todo"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Seleccionar fila"
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "catalogNumber",
        header: "Nº Catálogo",
        cell: ({ row }) => {
          const specimen = row.original
          return (
            <div className="flex items-center gap-2">
              <Button
                variant="link"
                className="p-0 h-auto font-medium"
                onClick={() => onView?.(specimen)}
              >
                {specimen.catalogNumber}
              </Button>
              {specimen.images && specimen.images.length > 0 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <IconPhoto className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{specimen.images.length} imagen(es)</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          )
        },
      },
      {
        accessorKey: "family",
        header: "Familia",
        cell: ({ row }) => (
          <span className="font-medium">{row.original.family}</span>
        ),
      },
      {
        accessorKey: "scientificName",
        header: "Nombre Científico",
        cell: ({ row }) => (
          <span className="italic">{row.original.scientificName}</span>
        ),
      },
      {
        accessorKey: "collector",
        header: "Colector",
        cell: ({ row }) => {
          const collector = row.original.collector
          if (!collector) return "-"
          return `${collector.firstName} ${collector.lastName}`
        },
      },
      {
        accessorKey: "status",
        header: "Estado",
        cell: ({ row }) => {
          const status = row.original.status as SpecimenStatus
          const Icon = statusIcons[status]
          return (
            <Badge className={cn(statusColors[status], "text-white")}>
              <Icon className="mr-1 h-3 w-3" />
              {SPECIMEN_STATUS_LABELS[status]}
            </Badge>
          )
        },
      },
      {
        id: "verification",
        header: "Verificación",
        cell: ({ row }) => {
          const specimen = row.original
          return (
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    {specimen.isVerified ? (
                      <IconCheck className="h-4 w-4 text-green-600" />
                    ) : (
                      <IconX className="h-4 w-4 text-gray-400" />
                    )}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{specimen.isVerified ? "Verificado" : "No verificado"}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    {specimen.isDigitized ? (
                      <IconClipboard className="h-4 w-4 text-blue-600" />
                    ) : (
                      <IconClipboard className="h-4 w-4 text-gray-400" />
                    )}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{specimen.isDigitized ? "Digitalizado" : "No digitalizado"}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )
        },
      },
      {
        accessorKey: "herbarium",
        header: "Herbario",
        cell: ({ row }) => row.original.herbarium || "-",
      },
      {
        accessorKey: "createdAt",
        header: "Fecha de Registro",
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {format(new Date(row.original.createdAt), "dd MMM yyyy", { locale: es })}
          </span>
        ),
      },
      {
        id: "actions",
        cell: ({ row }) => {
          const specimen = row.original
          const hasActiveLoans = specimen.loans?.some((loan) => loan.status === "ACTIVE")

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Abrir menú</span>
                  <IconDotsVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onView?.(specimen)}>
                  <IconEye className="mr-2 h-4 w-4" />
                  Ver detalles
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit?.(specimen)}>
                  <IconEdit className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onAddIdentification?.(specimen)}>
                  <IconLeaf className="mr-2 h-4 w-4" />
                  Agregar identificación
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => onCreateLoan?.(specimen)}
                  disabled={hasActiveLoans}
                >
                  <IconClipboard className="mr-2 h-4 w-4" />
                  Crear préstamo
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {!specimen.isVerified && (
                  <DropdownMenuItem onClick={() => handleVerify(specimen.id)}>
                    <IconCheck className="mr-2 h-4 w-4" />
                    Verificar
                  </DropdownMenuItem>
                )}
                {!specimen.isDigitized && (
                  <DropdownMenuItem onClick={() => handleDigitize(specimen.id)}>
                    <IconClipboard className="mr-2 h-4 w-4" />
                    Marcar como digitalizado
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-red-600"
                  onClick={() => handleDelete(specimen.id, specimen.catalogNumber)}
                  disabled={hasActiveLoans}
                >
                  <IconTrash className="mr-2 h-4 w-4" />
                  Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
      },
    ],
    [specimens, onEdit, onView, onCreateLoan, onAddIdentification]
  )

  const table = useReactTable({
    data: specimens,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
      globalFilter,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex flex-1 items-center space-x-2">
          <div className="relative w-full max-w-sm">
            <IconSearch className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar especímenes..."
              value={globalFilter ?? ""}
              onChange={(event) => setGlobalFilter(event.target.value)}
              className="pl-8"
            />
          </div>
          <Button variant="outline" size="sm">
            <IconFilter className="mr-2 h-4 w-4" />
            Filtros
          </Button>
        </div>
        <div className="flex items-center space-x-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <IconLayoutColumns className="mr-2 h-4 w-4" />
                Columnas
                <IconChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => {
                  return (
                    <DropdownMenuItem
                      key={column.id}
                      className="capitalize"
                      onSelect={(e) => e.preventDefault()}
                    >
                      <Checkbox
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                        className="mr-2"
                      />
                      {column.id}
                    </DropdownMenuItem>
                  )
                })}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm">
            <IconDownload className="mr-2 h-4 w-4" />
            Exportar
          </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id} colSpan={header.colSpan}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No se encontraron especímenes.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between px-2">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} de{" "}
          {table.getFilteredRowModel().rows.length} fila(s) seleccionada(s).
        </div>
        <div className="flex items-center space-x-6 lg:space-x-8">
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium">Filas por página</p>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => {
                table.setPageSize(Number(value))
              }}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue placeholder={table.getState().pagination.pageSize} />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 40, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-[100px] items-center justify-center text-sm font-medium">
            Página {table.getState().pagination.pageIndex + 1} de{" "}
            {table.getPageCount()}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Ir a la primera página</span>
              <IconChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Ir a la página anterior</span>
              <IconChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Ir a la página siguiente</span>
              <IconChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Ir a la última página</span>
              <IconChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}