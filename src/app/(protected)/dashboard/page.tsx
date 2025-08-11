'use client'

import { useState, useEffect } from 'react'
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card'
import { 
  Leaf, 
  TreePine, 
  Flower2, 
  Calendar,
  TrendingUp,
  Database,
  Users,
  Image as ImageIcon,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface DashboardStats {
  totalSpecimens: number
  publishedSpecimens: number
  digitizedSpecimens: number
  totalImages: number
  recentSpecimens: Array<{
    id: string
    scientificName: string
    catalogNumber: string
    createdAt: string
    status: string
  }>
  specimensByFamily: Array<{
    family: string
    count: number
  }>
  monthlyGrowth: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalSpecimens: 0,
    publishedSpecimens: 0,
    digitizedSpecimens: 0,
    totalImages: 0,
    recentSpecimens: [],
    specimensByFamily: [],
    monthlyGrowth: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch dashboard statistics from the dedicated API
        const dashboardRes = await fetch('/api/dashboard/stats')
        if (dashboardRes.ok) {
          const dashboardData = await dashboardRes.json()
          
          setStats({
            totalSpecimens: dashboardData.totalSpecimens || 0,
            publishedSpecimens: dashboardData.publishedSpecimens || 0,
            digitizedSpecimens: dashboardData.digitizedSpecimens || 0,
            totalImages: dashboardData.totalImages || 0,
            recentSpecimens: dashboardData.recentSpecimens || [],
            specimensByFamily: dashboardData.specimensByFamily || [],
            monthlyGrowth: dashboardData.monthlyGrowth || 0
          })
        } else {
          // Fallback to basic stats if new endpoint fails
          const statsRes = await fetch('/api/specimens/stats')
          if (statsRes.ok) {
            const statsData = await statsRes.json()
            
            setStats({
              totalSpecimens: statsData.total || 0,
              publishedSpecimens: Math.floor((statsData.total || 0) * 0.8),
              digitizedSpecimens: statsData.total || 0,
              totalImages: statsData.total || 0,
              recentSpecimens: [],
              specimensByFamily: [],
              monthlyGrowth: 0
            })
          }
        }
      } catch (error) {
        console.error('Error loading dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const primaryColor = 'hsl(333.3, 71.4%, 50.6%)'

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Resumen del Herbario Digital</p>
        </div>
        <div className="flex gap-2">
          <Link href="/specimens/new">
            <Button style={{ backgroundColor: primaryColor }} className="text-white">
              <Leaf className="mr-2" size={20} />
              Nuevo Espécimen
            </Button>
          </Link>
          <Link href="/specimens">
            <Button variant="outline">
              Ver Catálogo
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Especímenes
            </CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSpecimens}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+{stats.monthlyGrowth}%</span> este mes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Publicados
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.publishedSpecimens}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalSpecimens > 0 
                ? `${Math.round((stats.publishedSpecimens / stats.totalSpecimens) * 100)}% del total`
                : '0% del total'
              }
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Digitalizados
            </CardTitle>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.digitizedSpecimens}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalImages} imágenes totales
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Crecimiento Mensual
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{stats.monthlyGrowth}%</div>
            <p className="text-xs text-muted-foreground">
              Comparado con el mes anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Specimens */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Especímenes Recientes</CardTitle>
            <CardDescription>
              Últimos especímenes agregados al catálogo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentSpecimens.length > 0 ? (
                stats.recentSpecimens.map((specimen) => (
                  <div key={specimen.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center" 
                           style={{ backgroundColor: `${primaryColor}20` }}>
                        <Leaf size={20} style={{ color: primaryColor }} />
                      </div>
                      <div>
                        <p className="font-medium">{specimen.scientificName}</p>
                        <p className="text-sm text-gray-500">#{specimen.catalogNumber}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {specimen.status === 'PUBLISHED' ? (
                        <span className="flex items-center text-xs text-green-600">
                          <CheckCircle size={14} className="mr-1" />
                          Publicado
                        </span>
                      ) : (
                        <span className="flex items-center text-xs text-yellow-600">
                          <Clock size={14} className="mr-1" />
                          Pendiente
                        </span>
                      )}
                      <Link href={`/specimens/${specimen.id}`}>
                        <Button variant="ghost" size="sm">
                          Ver
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Leaf size={48} className="mx-auto mb-2 text-gray-300" />
                  <p>No hay especímenes recientes</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Specimens by Family */}
        <Card>
          <CardHeader>
            <CardTitle>Por Familia Botánica</CardTitle>
            <CardDescription>
              Distribución de especímenes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.specimensByFamily.map((family, index) => {
                const icons = [TreePine, Flower2, Leaf, TreePine]
                const Icon = icons[index % icons.length]
                const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899']
                const color = colors[index % colors.length]
                
                return (
                  <div key={family.family} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Icon size={20} style={{ color }} />
                      <span className="font-medium">{family.family}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="h-2 rounded-full transition-all"
                          style={{ 
                            width: `${stats.specimensByFamily.length > 0 
                              ? Math.min((family.count / Math.max(...stats.specimensByFamily.map(f => f.count))) * 100, 100)
                              : 0
                            }%`,
                            backgroundColor: color
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium w-8 text-right">{family.count}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Acciones Rápidas</CardTitle>
          <CardDescription>
            Accesos directos a las funciones más utilizadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link href="/specimens/new">
              <Button variant="outline" className="w-full h-20 flex-col gap-2">
                <Leaf size={24} />
                <span className="text-xs">Nuevo Espécimen</span>
              </Button>
            </Link>
            <Link href="/specimens">
              <Button variant="outline" className="w-full h-20 flex-col gap-2">
                <Database size={24} />
                <span className="text-xs">Ver Catálogo</span>
              </Button>
            </Link>
            <Link href="/users">
              <Button variant="outline" className="w-full h-20 flex-col gap-2">
                <Users size={24} />
                <span className="text-xs">Gestionar Usuarios</span>
              </Button>
            </Link>
            <Link href="/roles">
              <Button variant="outline" className="w-full h-20 flex-col gap-2">
                <AlertCircle size={24} />
                <span className="text-xs">Roles y Permisos</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}