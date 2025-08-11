import { Icon } from '@tabler/icons-react'

export interface SidebarModule {
  id: string
  name: string
  displayName: string
  icon: string | null
  route: string | null
  order: number
  permissions: string[]
}

export interface SidebarUser {
  id: string
  name: string
  email: string
  avatar: string | null
  role: string
  username: string
}

export interface SidebarData {
  user: SidebarUser
  modules: SidebarModule[]
}

export interface NavMainItem {
  title: string
  url: string
  icon?: Icon
}

export interface NavDocumentItem {
  name: string
  url: string
  icon: Icon
}

export interface NavSecondaryItem {
  title: string
  url: string
  icon: Icon
}

export type IconMapType = Record<string, Icon>