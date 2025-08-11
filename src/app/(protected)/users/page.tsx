import { Suspense } from 'react'
import { UsersDataTable } from '@/components/users/users-data-table'
import { getUsersWithRoles } from '@/app/actions/users'

export default async function UsersPage() {
  const users = await getUsersWithRoles()

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Usuarios</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Gestiona los usuarios del sistema
          </p>
        </div>
      </div>

      <Suspense fallback={<div>Cargando usuarios...</div>}>
        <UsersDataTable initialUsers={users} />
      </Suspense>
    </div>
  )
}