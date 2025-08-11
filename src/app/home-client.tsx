'use client'
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Leaf, Flower2, TreePine, Search, BookOpen, Users, Heart, ShieldCheck, Menu, X, Star, ArrowRight, Sprout, Sun, Calendar, MapPin, Mountain, Table, Eye, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface FeaturedPlant {
  id: string;
  name: string;
  scientific: string;
  family: string;
  uses: string;
  image: string | null;
  catalogNumber: string;
  collectionDate: string | null;
  location: string | null;
  habitat: string | null;
  altitude: string | null;
}

interface PlantStats {
  total: number;
  medicinal: number;
  aromatic: number;
  ornamental: number;
  native: number;
}

interface HomeClientProps {
  featuredPlants?: FeaturedPlant[];
  stats?: PlantStats;
}

export default function HomeClient({ featuredPlants: initialPlants, stats: initialStats }: HomeClientProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [featuredPlants, setFeaturedPlants] = useState<FeaturedPlant[]>(initialPlants || []);
  const [stats, setStats] = useState<PlantStats>(initialStats || {
    total: 0,
    medicinal: 0,
    aromatic: 0,
    ornamental: 0,
    native: 0
  });
  const [loading, setLoading] = useState(!initialPlants || !initialStats);

  // Estados para búsqueda y paginación
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const primaryColor = 'hsl(333.3, 71.4%, 50.6%)';

  // Filtrar plantas basado en búsqueda
  const filteredPlants = featuredPlants.filter(plant => {
    const search = searchTerm.toLowerCase();
    return (
      plant.name.toLowerCase().includes(search) ||
      plant.scientific.toLowerCase().includes(search) ||
      plant.family.toLowerCase().includes(search) ||
      plant.catalogNumber.toLowerCase().includes(search) ||
      (plant.location && plant.location.toLowerCase().includes(search))
    );
  });

  // Calcular paginación
  const totalPages = Math.ceil(filteredPlants.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPlants = filteredPlants.slice(startIndex, endIndex);

  // Resetear página cuando cambia la búsqueda
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    // Cargar datos dinámicamente
    const fetchData = async () => {
      try {
        const [plantsRes, statsRes] = await Promise.all([
          fetch('/api/specimens/featured?limit=100', {
            next: { revalidate: 60 } // Cache por 60 segundos
          }),
          fetch('/api/specimens/stats', {
            next: { revalidate: 300 } // Cache por 5 minutos
          })
        ]);

        if (plantsRes.ok) {
          const plantsData = await plantsRes.json();
          setFeaturedPlants(plantsData);
        }

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }
      } catch (error) {
        console.error('Error cargando datos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const plantCategories = [
    { name: 'Medicinales', count: stats.medicinal, icon: Heart },
    { name: 'Aromáticas', count: stats.aromatic, icon: Flower2 },
    { name: 'Ornamentales', count: stats.ornamental, icon: Sun },
    { name: 'Nativas', count: stats.native, icon: TreePine }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-green-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <Leaf size={28} style={{ color: primaryColor }} />
              <span className="text-2xl font-bold" style={{ color: primaryColor }}>
                Herbario Digital
              </span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#coleccion" className="text-gray-700 hover:text-green-700 transition">Colección</a>
              <a href="#buscar" className="text-gray-700 hover:text-green-700 transition">Buscar Plantas</a>
              <a href="#educacion" className="text-gray-700 hover:text-green-700 transition">Educación</a>
              <a href="#contacto" className="text-gray-700 hover:text-green-700 transition">Contacto</a>
              <Link href="/login">
                <Button
                  className="ml-4 text-white shadow-lg hover:shadow-xl transition-all"
                  style={{ backgroundColor: primaryColor }}
                >
                  Login
                </Button>
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-gray-700 hover:text-gray-900"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-green-200">
            <div className="px-4 py-3 space-y-3">
              <a href="#coleccion" className="block text-gray-700 hover:text-green-700">Colección</a>
              <a href="#buscar" className="block text-gray-700 hover:text-green-700">Buscar Plantas</a>
              <a href="#educacion" className="block text-gray-700 hover:text-green-700">Educación</a>
              <a href="#contacto" className="block text-gray-700 hover:text-green-700">Contacto</a>
              <Link href="/login" className="block">
                <Button
                  className="w-full text-white mt-2"
                  style={{ backgroundColor: primaryColor }}
                >
                  Login
                </Button>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-20 pb-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 text-8xl">🌿</div>
          <div className="absolute top-20 right-20 text-7xl">🌺</div>
          <div className="absolute bottom-10 left-1/3 text-9xl">🍃</div>
          <div className="absolute bottom-20 right-10 text-6xl">🌸</div>
        </div>
        <div className="max-w-7xl mx-auto relative">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Descubre el Mundo
              <span className="block mt-2" style={{ color: primaryColor }}>
                de las Plantas Medicinales
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Explora nuestra colección de {stats.total > 0 ? `más de ${stats.total}` : ''} especies botánicas documentadas.
              Aprende sobre sus propiedades, usos tradicionales y cultivo sostenible.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/specimens">
                <Button
                  size="lg"
                  className="text-white shadow-xl hover:shadow-2xl transition-all transform hover:scale-105"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Search className="mr-2" size={20} />
                  Explorar Herbario
                </Button>
              </Link>
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-green-600 text-green-700 hover:bg-green-50 transition-all"
              >
                <BookOpen className="mr-2" size={20} />
                Guía de Plantas
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {plantCategories.map((category) => {
              const Icon = category.icon;
              return (
                <div key={category.name} className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
                    style={{ backgroundColor: `${primaryColor}15` }}>
                    <Icon size={32} style={{ color: primaryColor }} />
                  </div>
                  <div className="text-3xl font-bold mb-1" style={{ color: primaryColor }}>
                    {category.count > 0 ? `${category.count}+` : '0'}
                  </div>
                  <p className="text-gray-600">{category.name}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Plants - Optimized Table View */}
      <section id="coleccion" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-green-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Table size={32} style={{ color: primaryColor }} />
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                Catálogo de Plantas
              </h2>
            </div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Vista optimizada de las especies en nuestra colección
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
              <p className="text-gray-500 mt-4">Cargando datos...</p>
            </div>
          ) : featuredPlants.length > 0 ? (
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              {/* Barra de búsqueda y controles */}
              <div className="p-4 bg-gray-50 border-b border-gray-200">
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="relative w-full sm:w-96">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      placeholder="Buscar por nombre, familia, catálogo o ubicación..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm('')}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">Mostrar:</span>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                    <span className="text-sm text-gray-600">
                      {filteredPlants.length} resultados
                    </span>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Catálogo
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nombre Común
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nombre Científico
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Familia
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fecha
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ubicación
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentPlants.map((plant) => (
                      <tr key={plant.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          #{plant.catalogNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {plant.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 italic">
                          {plant.scientific}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {plant.family}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {plant.collectionDate
                            ? format(new Date(plant.collectionDate), 'dd/MM/yyyy', { locale: es })
                            : '-'
                          }
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          <div className="max-w-xs truncate">
                            {plant.location || '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                          <div className="flex items-center justify-center gap-2">
                            {plant.image && (
                              <button
                                onClick={() => window.open(plant.image!, '_blank')}
                                className="text-blue-600 hover:text-blue-800 transition-colors p-2 hover:bg-blue-50 rounded-lg"
                                title="Ver imagen"
                              >
                                <Eye size={18} />
                              </button>
                            )}
                            <Link href={`/specimens/${plant.id}`}>
                              <button
                                className="text-green-600 hover:text-green-800 transition-colors p-2 hover:bg-green-50 rounded-lg"
                                title="Ver detalles"
                              >
                                <ExternalLink size={18} />
                              </button>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mensaje cuando no hay resultados de búsqueda */}
              {filteredPlants.length === 0 && searchTerm && (
                <div className="text-center py-12">
                  <p className="text-gray-500">No se encontraron plantas que coincidan con &quot;{searchTerm}&quot;</p>
                  <button
                    onClick={() => setSearchTerm('')}
                    className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                  >
                    Limpiar búsqueda
                  </button>
                </div>
              )}

              {/* Footer de la tabla con paginación */}
              {filteredPlants.length > 0 && (
                <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-700">
                        Mostrando {startIndex + 1}-{Math.min(endIndex, filteredPlants.length)} de {filteredPlants.length} resultados
                      </span>
                      {filteredPlants.length < stats.total && (
                        <span className="text-sm text-gray-500">
                          ({stats.total} total en el catálogo)
                        </span>
                      )}
                    </div>

                    {/* Controles de paginación */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCurrentPage(1)}
                        disabled={currentPage === 1}
                        className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Primera
                      </button>
                      <button
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Anterior
                      </button>

                      {/* Números de página */}
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }

                          return (
                            <button
                              key={i}
                              onClick={() => setCurrentPage(pageNum)}
                              className={`px-3 py-1 text-sm rounded-lg ${currentPage === pageNum
                                  ? 'text-white'
                                  : 'border border-gray-300 hover:bg-gray-100'
                                }`}
                              style={currentPage === pageNum ? { backgroundColor: primaryColor } : {}}
                            >
                              {pageNum}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Siguiente
                      </button>
                      <button
                        onClick={() => setCurrentPage(totalPages)}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Última
                      </button>

                      <Link href="/specimens" className="ml-4">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-sm"
                          style={{ borderColor: primaryColor, color: primaryColor }}
                        >
                          Ver todos <ArrowRight className="ml-2" size={14} />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-lg">
              <Table size={64} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No hay plantas en el catálogo</p>
              <p className="text-sm text-gray-400 mt-2">Las plantas agregadas aparecerán aquí</p>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section id="educacion" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Recursos del Herbario
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Herramientas y conocimiento para botánicos, estudiantes y entusiastas
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${primaryColor}20` }}>
                  <Search size={24} style={{ color: primaryColor }} />
                </div>
                <h3 className="font-semibold mb-2">Búsqueda Avanzada</h3>
                <p className="text-sm text-gray-600">
                  Encuentra plantas por nombre, familia, propiedades o región
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${primaryColor}20` }}>
                  <BookOpen size={24} style={{ color: primaryColor }} />
                </div>
                <h3 className="font-semibold mb-2">Guías de Cultivo</h3>
                <p className="text-sm text-gray-600">
                  Aprende a cultivar y cuidar cada especie correctamente
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${primaryColor}20` }}>
                  <Heart size={24} style={{ color: primaryColor }} />
                </div>
                <h3 className="font-semibold mb-2">Usos Medicinales</h3>
                <p className="text-sm text-gray-600">
                  Información detallada sobre propiedades terapéuticas
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${primaryColor}20` }}>
                  <ShieldCheck size={24} style={{ color: primaryColor }} />
                </div>
                <h3 className="font-semibold mb-2">Conservación</h3>
                <p className="text-sm text-gray-600">
                  Proyectos de preservación de especies en peligro
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>



      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Comunidad Botánica
            </h2>
            <p className="text-lg text-gray-600">
              Lo que dicen nuestros usuarios
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} size={16} fill={primaryColor} style={{ color: primaryColor }} />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">
                  Una herramienta invaluable para mi investigación botánica. La información es precisa y bien documentada.
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-green-200 mr-3 flex items-center justify-center">
                    <Users size={20} className="text-green-700" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Dra. María García</p>
                    <p className="text-xs text-gray-500">Bióloga, Universidad</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} size={16} fill={primaryColor} style={{ color: primaryColor }} />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">
                  Perfecto para aprender sobre plantas medicinales. Las guías de cultivo son muy detalladas.
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-green-200 mr-3 flex items-center justify-center">
                    <Leaf size={20} className="text-green-700" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Carlos Mendoza</p>
                    <p className="text-xs text-gray-500">Herbolario</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} size={16} fill={primaryColor} style={{ color: primaryColor }} />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">
                  Excelente recurso educativo. Mis estudiantes lo usan constantemente para sus proyectos.
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-green-200 mr-3 flex items-center justify-center">
                    <BookOpen size={20} className="text-green-700" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Prof. Ana Ruiz</p>
                    <p className="text-xs text-gray-500">Docente de Botánica</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-green-50 to-green-100">
        <div className="max-w-4xl mx-auto text-center">
          <Flower2 size={48} className="mx-auto mb-6" style={{ color: primaryColor }} />
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Únete a Nuestra Comunidad
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Accede a contenido exclusivo, guías descargables y participa en nuestros foros
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="text-white shadow-xl hover:shadow-2xl transition-all transform hover:scale-105"
              style={{ backgroundColor: primaryColor }}
            >
              Registrarse Gratis <ArrowRight className="ml-2" size={20} />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-2 border-green-600 text-green-700 hover:bg-green-50"
            >
              Ver Membresías
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Leaf size={24} style={{ color: primaryColor }} />
                <h3 className="text-xl font-bold" style={{ color: primaryColor }}>Herbario Digital</h3>
              </div>
              <p className="text-sm">Preservando el conocimiento botánico para las futuras generaciones.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Explorar</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/specimens" className="hover:text-white transition">Catálogo Completo</Link></li>
                <li><a href="#" className="hover:text-white transition">Plantas Medicinales</a></li>
                <li><a href="#" className="hover:text-white transition">Especies Nativas</a></li>
                <li><a href="#" className="hover:text-white transition">Guías de Campo</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Recursos</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">Blog Botánico</a></li>
                <li><a href="#" className="hover:text-white transition">Investigaciones</a></li>
                <li><a href="#" className="hover:text-white transition">Glosario</a></li>
                <li><a href="#" className="hover:text-white transition">Descargas</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Comunidad</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">Foros</a></li>
                <li><a href="#" className="hover:text-white transition">Eventos</a></li>
                <li><a href="#" className="hover:text-white transition">Voluntariado</a></li>
                <li><a href="#" className="hover:text-white transition">Contacto</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            <p>&copy; 2024 Herbario Digital. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}