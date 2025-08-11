# Guía de Soluciones - Herbario App

## Problema: Datos estáticos en producción con `npm start`

### Contexto del Problema
Cuando ejecutas `npm start` en una aplicación Next.js, estás sirviendo una versión de producción con páginas pre-renderizadas estáticamente. Esto significa que los datos se obtienen en tiempo de build, no en tiempo de ejecución. Si agregas nuevos registros a la base de datos, estos no se mostrarán hasta hacer un nuevo build.

### Síntomas
- Los nuevos registros agregados a la base de datos no aparecen en la página
- Solo se muestran los datos que existían al momento del último `npm run build`
- Los cambios en la base de datos requieren reconstruir toda la aplicación

### Solución Implementada: APIs Dinámicas con Client-Side Fetching

#### 1. Crear API Routes Dinámicas

**Archivo: `/src/app/api/specimens/featured/route.ts`**
```typescript
// API para obtener specimens destacados
// IMPORTANTE: Agregar export const dynamic = 'force-dynamic' 
// para evitar cache en producción

export async function GET(request: Request) {
  // Obtener datos de la base de datos
  const specimens = await prisma.specimen.findMany({
    where: { status: 'PUBLISHED' },
    include: { images: true },
    orderBy: { createdAt: 'desc' }
  });
  
  // IMPORTANTE: Corregir URLs de imágenes si es necesario
  // Convertir /uploads/... a /api/uploads/... para servir archivos
  const featuredPlants = specimens.map(specimen => {
    let imageUrl = specimen.images[0]?.url || null;
    if (imageUrl && imageUrl.startsWith('/uploads/')) {
      imageUrl = `/api${imageUrl}`;
    }
    // ... formatear datos
  });
  
  return NextResponse.json(featuredPlants);
}

export const dynamic = 'force-dynamic'; // Crítico para evitar cache
```

**Archivo: `/src/app/api/specimens/stats/route.ts`**
```typescript
// API para estadísticas
export async function GET() {
  const total = await prisma.specimen.count();
  return NextResponse.json({ total, /* ... más stats */ });
}

export const dynamic = 'force-dynamic';
```

#### 2. Modificar el Cliente para Usar Fetch Dinámico

**Archivo: `/src/app/home-client.tsx`**
```typescript
'use client'
import { useState, useEffect } from 'react';

export default function HomeClient({ 
  featuredPlants: initialPlants, 
  stats: initialStats 
}: HomeClientProps) {
  // Estado para datos dinámicos
  const [featuredPlants, setFeaturedPlants] = useState(initialPlants || []);
  const [stats, setStats] = useState(initialStats || defaultStats);
  const [loading, setLoading] = useState(!initialPlants);

  useEffect(() => {
    // Cargar datos dinámicamente al montar el componente
    const fetchData = async () => {
      try {
        const [plantsRes, statsRes] = await Promise.all([
          fetch('/api/specimens/featured?limit=10'),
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

  // Mostrar loading mientras carga
  if (loading) {
    return <div>Cargando...</div>;
  }

  // Renderizar con datos dinámicos
  return (
    <div>
      {/* Tu UI aquí */}
    </div>
  );
}
```

#### 3. Simplificar la Página Principal

**Archivo: `/src/app/page.tsx`**
```typescript
import HomeClient from './home-client';

export default async function HomePage() {
  // Ya no pasamos datos estáticos
  // El cliente los obtendrá dinámicamente
  return <HomeClient />;
}
```

### Puntos Clave de la Solución

1. **APIs con `force-dynamic`**: Previene el cache de Next.js en producción
2. **Client-Side Fetching**: Los datos se obtienen después del render inicial
3. **URLs de Imágenes**: Asegurar que apunten a `/api/uploads/` no solo `/uploads/`
4. **Estado Inicial Opcional**: Permite SSR inicial si se desea
5. **Loading State**: Mejora UX mientras se cargan los datos

### Ventajas de este Approach

- ✅ Los nuevos datos aparecen inmediatamente sin rebuild
- ✅ Funciona con `npm start` en producción
- ✅ No requiere reiniciar el servidor
- ✅ Escalable para agregar más endpoints dinámicos

### Consideraciones de Performance

- Los datos no están pre-renderizados (ligero impacto en SEO)
- Requiere una llamada adicional al servidor
- Para mitigar: implementar cache con `revalidate` si es apropiado

### Comandos Útiles

```bash
# Desarrollo (hot reload automático)
npm run dev

# Build de producción
npm run build

# Servidor de producción (sirve build estático + APIs dinámicas)
npm start

# Ver datos en Prisma Studio
npx prisma studio
```

### Debugging

Si las imágenes no cargan:
1. Verificar que la URL incluya `/api/uploads/` no solo `/uploads/`
2. Revisar que existe el route handler en `/api/uploads/specimens/[filename]/route.ts`
3. Verificar permisos de la carpeta `public/uploads`

### Aplicable a Otros Proyectos

Esta solución es útil para cualquier proyecto Next.js donde:
- Necesites datos actualizados en tiempo real
- Uses `npm start` para producción
- Los datos cambien frecuentemente
- No quieras hacer rebuild constantes

### Alternativas

1. **ISR (Incremental Static Regeneration)**: Para páginas semi-estáticas
2. **SSR completo**: Si necesitas SEO óptimo
3. **Webhooks**: Para rebuild automático cuando cambian los datos