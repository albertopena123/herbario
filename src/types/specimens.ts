// Tipos para el módulo de Especímenes

export enum SpecimenStatus {
  DRAFT = 'DRAFT',
  IN_REVIEW = 'IN_REVIEW',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED'
}

export enum ImageType {
  LABEL = 'LABEL',
  SPECIMEN = 'SPECIMEN',
  DETAIL = 'DETAIL',
  OTHER = 'OTHER'
}

export enum LoanStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  RETURNED = 'RETURNED',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED'
}

// Estructura flexible para los datos del espécimen
export interface SpecimenData {
  // Información básica
  collectionDate?: string
  collectionEndDate?: string
  collectorNumber?: string
  additionalCollectors?: string[]
  
  // Taxonomía
  kingdom?: string
  phylum?: string
  class?: string
  order?: string
  family?: string
  genus?: string
  species?: string
  subspecies?: string
  variety?: string
  author?: string
  yearPublished?: string
  determinedBy?: string
  dateIdentified?: string
  typeStatus?: string
  
  // Localidad
  country?: string
  stateProvince?: string
  county?: string
  municipality?: string
  locality?: string
  verbatimLocality?: string
  minimumElevationInMeters?: number
  maximumElevationInMeters?: number
  verbatimElevation?: string
  decimalLatitude?: number
  decimalLongitude?: number
  coordinateUncertaintyInMeters?: number
  verbatimCoordinates?: string
  geodeticDatum?: string
  georeferenceProtocol?: string
  georeferencedBy?: string
  georeferencedDate?: string
  
  // Hábitat y ecología
  habitat?: string
  habitatDetails?: string
  associatedTaxa?: string
  phenology?: string[]
  lifeForm?: string
  abundance?: string
  reproductiveCondition?: string
  establishmentMeans?: string
  
  // Características morfológicas
  plantHeight?: string
  dbh?: string // Diameter at breast height
  flowerColor?: string
  fruitColor?: string
  leafArrangement?: string
  plantDescription?: string
  fieldNotes?: string
  
  // Usos y etnobotánica
  vernacularName?: string[]
  languageOfVernacularName?: string[]
  uses?: string
  useCategory?: string[]
  
  // Preparación y preservación
  preparations?: string[]
  preservationMethod?: string
  numberOfDuplicates?: number
  
  // Información adicional
  associatedMedia?: string[]
  associatedReferences?: string[]
  rights?: string
  rightsHolder?: string
  license?: string
  bibliographicCitation?: string
  informationWithheld?: string
  dataGeneralizations?: string
  
  // Metadatos
  basisOfRecord?: string
  institutionCode?: string
  collectionCode?: string
  datasetName?: string
  ownerInstitutionCode?: string
  recordedBy?: string
  recordNumber?: string
  
  // Campos personalizados
  customFields?: Record<string, string | number | boolean | null>
}

// Interfaz principal del espécimen
export interface Specimen {
  id: string
  catalogNumber: string
  herbarium?: string | null
  family: string
  scientificName: string
  data: SpecimenData
  status: SpecimenStatus
  isVerified: boolean
  isDigitized: boolean
  collectorId: string
  collector?: User
  images?: SpecimenImage[]
  identifications?: Identification[]
  loans?: Loan[]
  createdAt: Date
  updatedAt: Date
}

// Interfaz para imágenes del espécimen
export interface SpecimenImage {
  id: string
  specimenId: string
  url: string
  thumbnailUrl?: string | null
  type: ImageType
  metadata?: Record<string, string | number | boolean | null>
  createdAt: Date
}

// Interfaz para identificaciones
export interface Identification {
  id: string
  specimenId: string
  identifiedBy: string
  identifier?: User
  family: string
  scientificName: string
  notes?: string | null
  identificationDate: Date
  isCurrent: boolean
  createdAt: Date
}

// Interfaz para préstamos
export interface Loan {
  id: string
  specimenId: string
  specimen?: Specimen
  borrowerName: string
  institution: string
  purpose: string
  loanDate: Date
  expectedReturn: Date
  actualReturn?: Date | null
  status: LoanStatus
  notes?: string | null
  createdAt: Date
}

// Interfaz de usuario (simplificada para evitar dependencias circulares)
interface User {
  id: string
  email: string
  username: string
  firstName: string
  lastName: string
}

// Tipos para formularios
export interface SpecimenFormInput {
  catalogNumber: string
  herbarium?: string
  family: string
  scientificName: string
  data: SpecimenData
  status?: SpecimenStatus
  isVerified?: boolean
  isDigitized?: boolean
}

export interface IdentificationFormInput {
  specimenId: string
  family: string
  scientificName: string
  notes?: string
  identificationDate: Date | string
  isCurrent?: boolean
}

export interface LoanFormInput {
  specimenId: string
  borrowerName: string
  institution: string
  purpose: string
  loanDate: Date | string
  expectedReturn: Date | string
  notes?: string
}

// Tipos para filtros y búsqueda
export interface SpecimenFilters {
  status?: SpecimenStatus[]
  family?: string[]
  collector?: string[]
  dateRange?: {
    from: Date
    to: Date
  }
  isVerified?: boolean
  isDigitized?: boolean
  hasImages?: boolean
  hasLoans?: boolean
  searchTerm?: string
  country?: string[]
  stateProvince?: string[]
}

// Tipo para respuesta paginada
export interface PaginatedSpecimens {
  specimens: Specimen[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// Tipo para estadísticas
export interface SpecimenStatistics {
  total: number
  byStatus: Record<SpecimenStatus, number>
  byFamily: Array<{ family: string; count: number }>
  verified: number
  digitized: number
  withImages: number
  activeLoans: number
  recentAdditions: number
}

// Exportar tipos de estado como constantes para uso en componentes
export const SPECIMEN_STATUS_LABELS: Record<SpecimenStatus, string> = {
  [SpecimenStatus.DRAFT]: 'Borrador',
  [SpecimenStatus.IN_REVIEW]: 'En revisión',
  [SpecimenStatus.PUBLISHED]: 'Publicado',
  [SpecimenStatus.ARCHIVED]: 'Archivado'
}

export const IMAGE_TYPE_LABELS: Record<ImageType, string> = {
  [ImageType.LABEL]: 'Etiqueta',
  [ImageType.SPECIMEN]: 'Espécimen',
  [ImageType.DETAIL]: 'Detalle',
  [ImageType.OTHER]: 'Otro'
}

export const LOAN_STATUS_LABELS: Record<LoanStatus, string> = {
  [LoanStatus.PENDING]: 'Pendiente',
  [LoanStatus.ACTIVE]: 'Activo',
  [LoanStatus.RETURNED]: 'Devuelto',
  [LoanStatus.OVERDUE]: 'Vencido',
  [LoanStatus.CANCELLED]: 'Cancelado'
}