'use client'
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Leaf, Eye, ExternalLink, Table, ArrowRight } from 'lucide-react';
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

export default function HomeClientTable() {
  const [featuredPlants, setFeaturedPlants] = useState<FeaturedPlant[]>([]);
  const [stats, setStats] = useState<PlantStats>({
    total: 0,
    medicinal: 0,
    aromatic: 0,
    ornamental: 0,
    native: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [plantsRes, statsRes] = await Promise.all([
          fetch('/api/specimens/featured?limit=50'), // Más datos para la tabla
          fetch('/api/specimens/stats')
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

  const primaryColor = 'hsl(333.3, 71.4%, 50.6%)';

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Table size={40} style={{ color: primaryColor }} />
            <h1 className="text-4xl font-bold text-gray-900">
              Catálogo de Especímenes
            </h1>
          </div>
          <p className="text-lg text-gray-600">
            Vista rápida y eficiente de todas las plantas en la colección
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold" style={{ color: primaryColor }}>
              {stats.total}
            </div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {stats.medicinal}
            </div>
            <div className="text-sm text-gray-600">Medicinales</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {stats.aromatic}
            </div>
            <div className="text-sm text-gray-600">Aromáticas</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">
              {stats.ornamental}
            </div>
            <div className="text-sm text-gray-600">Ornamentales</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">
              {stats.native}
            </div>
            <div className="text-sm text-gray-600">Nativas</div>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            <p className="text-gray-500 mt-4">Cargando datos...</p>
          </div>
        ) : featuredPlants.length > 0 ? (
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead style={{ backgroundColor: `${primaryColor}10` }}>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      #
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Catálogo
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Nombre Común
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Nombre Científico
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Familia
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Fecha
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Ubicación
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Imagen
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Detalles
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {featuredPlants.map((plant, index) => (
                    <tr key={plant.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                        {plant.catalogNumber}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {plant.name}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 italic">
                        {plant.scientific}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                        {plant.family}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                        {plant.collectionDate 
                          ? format(new Date(plant.collectionDate), 'dd/MM/yyyy', { locale: es })
                          : '-'
                        }
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        <div className="max-w-[200px] truncate" title={plant.location || ''}>
                          {plant.location || '-'}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-center">
                        {plant.image ? (
                          <button
                            onClick={() => window.open(plant.image!, '_blank')}
                            className="inline-flex items-center justify-center text-blue-600 hover:text-blue-800 transition-colors p-2 hover:bg-blue-50 rounded-lg"
                            title="Ver imagen en nueva pestaña"
                          >
                            <Eye size={18} />
                          </button>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-center">
                        <Link href={`/specimens/${plant.id}`}>
                          <button
                            className="inline-flex items-center justify-center text-green-600 hover:text-green-800 transition-colors p-2 hover:bg-green-50 rounded-lg"
                            title="Ver detalles completos"
                          >
                            <ExternalLink size={18} />
                          </button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Footer */}
            <div className="bg-gray-50 px-6 py-3 flex items-center justify-between border-t border-gray-200">
              <span className="text-sm text-gray-700">
                Mostrando {featuredPlants.length} de {stats.total} especímenes
              </span>
              <div className="flex gap-2">
                <Link href="/specimens">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-sm"
                    style={{ borderColor: primaryColor, color: primaryColor }}
                  >
                    Ver todos <ArrowRight className="ml-2" size={14} />
                  </Button>
                </Link>
                <Link href="/">
                  <Button
                    size="sm"
                    className="text-sm text-white"
                    style={{ backgroundColor: primaryColor }}
                  >
                    Vista de Cards
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <Table size={64} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No hay plantas en el catálogo</p>
            <p className="text-sm text-gray-400 mt-2">Las plantas agregadas aparecerán aquí</p>
          </div>
        )}
      </div>
    </div>
  );
}