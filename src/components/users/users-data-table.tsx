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
  IconDownload,
  IconCalendar,
  IconMail,
  IconUser,
  IconShieldCheck,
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
import { Calendar as CalendarIcon } from "lucide-react"
import { DateRange } from "react-day-picker"
import { DocumentType } from '@prisma/client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { UserFormDialog } from './user-form-dialog'
import { deleteUser, updateUser, toggleUserStatus } from '@/app/actions/users'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface User {
  id: string
  email: string
  username: string
  firstName: string
  lastName: string
  avatar: string | null
  emailVerified: boolean
  isActive: boolean
  documentType: DocumentType | null
  documentNumber: string | null
  phone?: string | null
  address?: string | null
  role: {
    id: string
    name: string
    description: string | null
  }
  createdAt: Date
  updatedAt: Date
}

interface UsersDataTableProps {
  initialUsers: User[]
}

export function UsersDataTable({ initialUsers }: UsersDataTableProps) {
  const [users, setUsers] = React.useState(initialUsers)
  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({
    phone: false,
    address: false,
    documentType: false,
    documentNumber: false,
  })
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  })
  const [globalFilter, setGlobalFilter] = React.useState("")
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>()
  const [selectedUser, setSelectedUser] = React.useState<User | null>(null)
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const router = useRouter()

  // Filtrar por rango de fechas
  const filteredByDate = React.useMemo(() => {
    if (!dateRange || !dateRange.from) return users
    
    // TypeScript necesita esta verificación adicional para el narrowing
    const fromDate = dateRange.from
    if (!fromDate) return users
    
    return users.filter(user => {
      // Convertir la fecha del usuario a inicio del día en hora local
      const userDate = new Date(user.createdAt)
      userDate.setHours(0, 0, 0, 0)
      
      // Las fechas del calendario ya vienen a las 00:00:00 hora local
      const from = new Date(fromDate)
      from.setHours(0, 0, 0, 0)
      
      const toDate = dateRange.to || fromDate
      const to = new Date(toDate)
      to.setHours(23, 59, 59, 999) // Incluir todo el día final
      
      return userDate >= from && userDate <= to
    })
  }, [users, dateRange])

  const columns: ColumnDef<User>[] = React.useMemo(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <div className="flex items-center justify-center">
            <Checkbox
              checked={
                table.getIsAllPageRowsSelected() ||
                (table.getIsSomePageRowsSelected() && "indeterminate")
              }
              onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
              aria-label="Seleccionar todo"
            />
          </div>
        ),
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
              aria-label="Seleccionar fila"
            />
          </div>
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "user",
        header: "Usuario",
        cell: ({ row }) => {
          const user = row.original
          return (
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatar || undefined} />
                <AvatarFallback>
                  {user.firstName[0]}{user.lastName[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">
                  {user.firstName} {user.lastName}
                </div>
                <div className="text-sm text-muted-foreground">
                  @{user.username}
                </div>
              </div>
            </div>
          )
        },
        enableHiding: false,
      },
      {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => {
          const user = row.original
          return (
            <div className="flex items-center gap-2">
              {user.emailVerified ? (
                <IconMail className="h-4 w-4 text-green-500" />
              ) : (
                <IconMail className="h-4 w-4 text-muted-foreground" />
              )}
              <span className={user.emailVerified ? '' : 'text-muted-foreground'}>
                {user.email}
              </span>
            </div>
          )
        },
      },
      {
        accessorKey: "role.name",
        header: "Rol",
        cell: ({ row }) => {
          const roleName = row.original.role.name
          const colors: Record<string, string> = {
            superadmin: 'bg-red-500',
            admin: 'bg-orange-500',
            moderator: 'bg-blue-500',
            user: 'bg-green-500',
          }
          return (
            <Badge className={cn(colors[roleName] || 'bg-gray-500', 'text-white')}>
              {roleName}
            </Badge>
          )
        },
      },
      {
        accessorKey: "documentType",
        header: "Tipo Doc.",
        cell: ({ row }) => row.original.documentType || '-',
      },
      {
        accessorKey: "documentNumber",
        header: "Nro. Documento",
        cell: ({ row }) => row.original.documentNumber || '-',
      },
      {
        accessorKey: "phone",
        header: "Teléfono",
        cell: ({ row }) => row.original.phone || '-',
      },
      {
        accessorKey: "address",
        header: "Dirección",
        cell: ({ row }) => row.original.address || '-',
      },
      {
        accessorKey: "isActive",
        header: "Estado",
        cell: ({ row }) => (
          <Badge variant={row.original.isActive ? 'default' : 'secondary'}>
            {row.original.isActive ? 'Activo' : 'Inactivo'}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Fecha Registro",
        cell: ({ row }) => {
          return format(new Date(row.original.createdAt), 'dd MMM yyyy', { locale: es })
        },
      },
      {
        id: "actions",
        cell: ({ row }) => {
          const user = row.original
          
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <IconDotsVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleEdit(user)}>
                  <IconUser className="h-4 w-4 mr-2" />
                  Editar Datos
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleChangePassword(user)}>
                  <IconShieldCheck className="h-4 w-4 mr-2" />
                  Cambiar Contraseña
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleToggleStatus(user)}>
                  {user.isActive ? (
                    <>
                      <IconUser className="h-4 w-4 mr-2 text-orange-600" />
                      <span className="text-orange-600">Desactivar Usuario</span>
                    </>
                  ) : (
                    <>
                      <IconUser className="h-4 w-4 mr-2 text-green-600" />
                      <span className="text-green-600">Activar Usuario</span>
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => handleDelete(user.id)}
                  className="text-red-600"
                >
                  <IconTrash className="h-4 w-4 mr-2" />
                  Eliminar Usuario
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
      },
    ],
    []
  )

  const table = useReactTable({
    data: filteredByDate,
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

  const handleEdit = (user: User) => {
    setSelectedUser(user)
    setIsFormOpen(true)
  }

  const handleCreate = () => {
    setSelectedUser(null)
    setIsFormOpen(true)
  }

  const handleChangePassword = (user: User) => {
    // TODO: Implementar modal específico para cambiar contraseña
    const newPassword = prompt(`Ingrese la nueva contraseña para ${user.firstName} ${user.lastName}:`)
    if (newPassword && newPassword.length >= 6) {
      updateUser(user.id, { password: newPassword })
        .then((result) => {
          if (result.success) {
            toast.success('Contraseña actualizada exitosamente')
          } else {
            toast.error(result.error || 'Error al cambiar la contraseña')
          }
        })
        .catch(() => {
          toast.error('Error al cambiar la contraseña')
        })
    } else if (newPassword) {
      toast.error('La contraseña debe tener al menos 6 caracteres')
    }
  }

  const handleToggleStatus = async (user: User) => {
    const action = user.isActive ? 'desactivar' : 'activar'
    if (!confirm(`¿Estás seguro de que deseas ${action} a ${user.firstName} ${user.lastName}?`)) {
      return
    }

    try {
      const result = await toggleUserStatus(user.id, !user.isActive)
      if (result.success) {
        setUsers(users.map(u => 
          u.id === user.id ? { ...u, isActive: !user.isActive } : u
        ))
        toast.success(`Usuario ${user.isActive ? 'desactivado' : 'activado'} exitosamente`)
      } else {
        toast.error(result.error || `Error al ${action} el usuario`)
      }
    } catch (error) {
      toast.error(`Error al ${action} el usuario`)
      console.error(error)
    }
  }

  const handleDelete = async (userId: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este usuario? Esta acción no se puede deshacer.')) {
      return
    }

    try {
      const result = await deleteUser(userId)
      if (result.success) {
        setUsers(users.filter(u => u.id !== userId))
        toast.success('Usuario eliminado exitosamente')
      } else {
        toast.error(result.error || 'Error al eliminar el usuario')
      }
    } catch (error) {
      toast.error('Error al eliminar el usuario')
      console.error(error)
    }
  }

  const handleFormSuccess = () => {
    router.refresh()
    setIsFormOpen(false)
    setSelectedUser(null)
  }

  const handleExport = () => {
    const selectedRows = table.getFilteredSelectedRowModel().rows
    const dataToExport = selectedRows.length > 0 
      ? selectedRows.map(row => row.original)
      : table.getFilteredRowModel().rows.map(row => row.original)

    const csv = [
      // Headers
      ['Nombre', 'Apellido', 'Email', 'Usuario', 'Rol', 'Estado', 'Fecha Registro'].join(','),
      // Data
      ...dataToExport.map(user => [
        user.firstName,
        user.lastName,
        user.email,
        user.username,
        user.role.name,
        user.isActive ? 'Activo' : 'Inactivo',
        format(new Date(user.createdAt), 'dd/MM/yyyy'),
      ].join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `usuarios-${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
    
    toast.success('Datos exportados exitosamente')
  }

  return (
    <div className="space-y-4">
      {/* Barra de herramientas */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar usuarios..."
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="justify-start text-left font-normal">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange?.from ? (
                  dateRange.to ? (
                    <>
                      {format(dateRange.from, "dd MMM", { locale: es })} -{" "}
                      {format(dateRange.to, "dd MMM yyyy", { locale: es })}
                    </>
                  ) : (
                    format(dateRange.from, "dd MMM yyyy", { locale: es })
                  )
                ) : (
                  <span>Filtrar por fecha</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={dateRange?.from}
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>

          {dateRange && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDateRange(undefined)}
            >
              Limpiar
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <IconLayoutColumns className="mr-2 h-4 w-4" />
                Columnas
                <IconChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {table
                .getAllColumns()
                .filter(
                  (column) =>
                    typeof column.accessorFn !== "undefined" &&
                    column.getCanHide()
                )
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  )
                })}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" size="sm" onClick={handleExport}>
            <IconDownload className="mr-2 h-4 w-4" />
            Exportar
          </Button>

          <Button onClick={handleCreate}>
            <IconPlus className="mr-2 h-4 w-4" />
            Nuevo Usuario
          </Button>
        </div>
      </div>

      {/* Tabla */}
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
                  No se encontraron resultados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginación */}
      <div className="flex items-center justify-between px-2">
        <div className="text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} de{" "}
          {table.getFilteredRowModel().rows.length} fila(s) seleccionadas.
        </div>
        <div className="flex items-center gap-6 lg:gap-8">
          <div className="flex items-center gap-2">
            <Label htmlFor="rows-per-page" className="text-sm font-medium">
              Filas por página
            </Label>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => {
                table.setPageSize(Number(value))
              }}
            >
              <SelectTrigger className="h-8 w-[70px]" id="rows-per-page">
                <SelectValue
                  placeholder={table.getState().pagination.pageSize}
                />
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
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Ir a la primera página</span>
              <IconChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 p-0"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Ir a la página anterior</span>
              <IconChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 p-0"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Ir a la siguiente página</span>
              <IconChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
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

      <UserFormDialog
        user={selectedUser}
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSuccess={handleFormSuccess}
      />
    </div>
  )
}