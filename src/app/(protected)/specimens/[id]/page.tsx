import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getSpecimenById } from '@/app/actions/specimens'
import { SpecimenDetailView } from '@/components/specimens/specimen-detail-view'

interface SpecimenDetailPageProps {
  params: Promise<{
    id: string
  }>
}

export async function generateMetadata({ params }: SpecimenDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const result = await getSpecimenById(id)
  
  if (!result.success || !result.data) {
    return {
      title: 'Espécimen no encontrado',
    }
  }

  return {
    title: `${result.data.catalogNumber} - ${result.data.scientificName}`,
    description: `Detalles del espécimen ${result.data.catalogNumber}`,
  }
}

export default async function SpecimenDetailPage({ params }: SpecimenDetailPageProps) {
  const { id } = await params
  const result = await getSpecimenById(id)

  if (!result.success || !result.data) {
    notFound()
  }

  return <SpecimenDetailView specimen={result.data} />
}