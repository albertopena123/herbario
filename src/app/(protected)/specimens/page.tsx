import { Metadata } from 'next'
import { getSpecimens, getSpecimenStatistics } from '@/app/actions/specimens'
import { SpecimensClient } from './specimens-client'
import { SpecimenStatus } from '@/types'

export const metadata: Metadata = {
  title: 'Especímenes - Herbario Digital',
  description: 'Gestión de especímenes del herbario',
}

export default async function SpecimensPage() {
  const [specimensResult, statisticsResult] = await Promise.all([
    getSpecimens(undefined, 1, 20), // Obtener los primeros 20 especímenes
    getSpecimenStatistics()
  ])

  const specimens = specimensResult.success && specimensResult.data 
    ? specimensResult.data.specimens 
    : []
    
  const statistics = statisticsResult.success && statisticsResult.data
    ? statisticsResult.data
    : {
        total: 0,
        byStatus: {
          [SpecimenStatus.DRAFT]: 0,
          [SpecimenStatus.IN_REVIEW]: 0,
          [SpecimenStatus.PUBLISHED]: 0,
          [SpecimenStatus.ARCHIVED]: 0
        },
        byFamily: [],
        verified: 0,
        digitized: 0,
        withImages: 0,
        activeLoans: 0,
        recentAdditions: 0
      }

  return <SpecimensClient initialSpecimens={specimens} statistics={statistics} />
}