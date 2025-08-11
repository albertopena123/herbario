"use client"

import * as React from "react"
import { useEffect, useState } from "react"
import {
  IconChartBar,
  IconDashboard,
  IconDatabase,
  IconFolder,
  IconHelp,
  IconReport,
  IconSearch,
  IconSettings,
  IconUsers,
  IconPlant,
  IconFlower,
  IconMapPin,
  IconCertificate,
  IconExchange,
  IconShield,
  IconLayoutDashboard,
  IconLeaf,
  IconMicroscope,
  IconCoins,
  IconFileText,
} from "@tabler/icons-react"

import { NavDocuments } from '@/components/nav-documents'
import { NavMain } from '@/components/nav-main'
import { NavSecondary } from '@/components/nav-secondary'
import { NavUser } from '@/components/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { getSidebarData } from '@/app/actions/sidebar'
import type { SidebarData, SidebarModule, IconMapType, NavMainItem, NavDocumentItem, NavSecondaryItem } from '@/types/sidebar'

// Mapeo de iconos según el nombre del icono en la base de datos
const iconMap: IconMapType = {
  // Iconos de la base de datos
  layoutdashboard: IconLayoutDashboard,
  leaf: IconLeaf,
  microscope: IconMicroscope,
  coins: IconCoins,
  users: IconUsers,
  shield: IconShield,
  filetext: IconFileText,
  settings: IconSettings,
  // Iconos adicionales por nombre de módulo (fallback)
  dashboard: IconDashboard,
  specimens: IconPlant,
  herbarium: IconFlower,
  loans: IconExchange,
  identifications: IconCertificate,
  locations: IconMapPin,
  roles: IconShield,
  analytics: IconChartBar,
  reports: IconReport,
  database: IconDatabase,
}

const getIcon = (iconName: string | null, moduleName: string | null = null) => {
  if (!iconName && !moduleName) return IconFolder

  // Primero intentar con el nombre del icono de la BD
  if (iconName) {
    const icon = iconMap[iconName.toLowerCase()]
    if (icon) return icon
  }

  // Si no, intentar con el nombre del módulo
  if (moduleName) {
    const icon = iconMap[moduleName.toLowerCase()]
    if (icon) return icon
  }

  return IconFolder
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [sidebarData, setSidebarData] = useState<SidebarData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getSidebarData()
        if (data) {
          setSidebarData(data)
        }
      } catch (error) {
        console.error('Error fetching sidebar data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading || !sidebarData) {
    return (
      <Sidebar collapsible="offcanvas" {...props}>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton className="data-[slot=sidebar-menu-button]:!p-1.5">
                <IconPlant className="!size-5" />
                <span className="text-base font-semibold">Herbario Digital</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <div className="px-3 py-2 text-sm text-muted-foreground">Cargando...</div>
        </SidebarContent>
      </Sidebar>
    )
  }

  // Preparar los datos para los componentes Nav
  const navMain: NavMainItem[] = sidebarData.modules
    .filter((module: SidebarModule) => ['dashboard', 'specimens', 'identifications', 'loans', 'users', 'roles'].includes(module.name.toLowerCase()))
    .map((module: SidebarModule) => ({
      title: module.displayName,
      url: module.route || `/dashboard/${module.name.toLowerCase()}`,
      icon: getIcon(module.icon, module.name),
    }))

  const navDocuments: NavDocumentItem[] = sidebarData.modules
    .filter((module: SidebarModule) => ['reports', 'settings'].includes(module.name.toLowerCase()))
    .map((module: SidebarModule) => ({
      name: module.displayName,
      url: module.route || `/dashboard/${module.name.toLowerCase()}`,
      icon: getIcon(module.icon, module.name),
    }))

  const navSecondary: NavSecondaryItem[] = [
    {
      title: "Configuración",
      url: "/dashboard/settings",
      icon: IconSettings,
    },
    {
      title: "Ayuda",
      url: "/dashboard/help",
      icon: IconHelp,
    },
    {
      title: "Buscar",
      url: "/dashboard/search",
      icon: IconSearch,
    },
  ]

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="/dashboard">
                <IconPlant className="!size-5" />
                <span className="text-base font-semibold">Herbario Digital</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        {navDocuments.length > 0 && <NavDocuments items={navDocuments} />}
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={sidebarData.user} />
      </SidebarFooter>
    </Sidebar>
  )
}