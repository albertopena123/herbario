import { Metadata } from 'next'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'

export const metadata: Metadata = {
  title: 'Especímenes',
  description: 'Gestión de especímenes del herbario',
}

export default function SpecimensLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <div className="flex items-center gap-2">
          <span className="font-semibold">Especímenes del Herbario</span>
        </div>
      </header>
      {children}
    </>
  )
}