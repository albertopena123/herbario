"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { 
  IconPhone, 
  IconMail, 
  IconUser, 
  IconQuestionMark,
  IconBook,
  IconBrandWhatsapp,
  IconInfoCircle,
  IconDownload,
  IconUpload,
  IconSearch,
  IconEdit,
  IconTrash,
  IconPlant,
  IconCamera,
  IconMapPin,
  IconCalendar
} from "@tabler/icons-react"

export default function HelpPage() {
  const contactInfo = {
    name: "Alberto Peña Mondragon",
    phone: "997015769",
    email: "apenam@unamad.edu.pe",
    institution: "Universidad Nacional Amazónica de Madre de Dios"
  }

  const faqs = [
    {
      question: "¿Cómo registro un nuevo espécimen?",
      answer: "Para registrar un nuevo espécimen, ve al módulo de 'Especímenes' y haz clic en 'Nuevo Espécimen'. Completa todos los campos requeridos incluyendo información taxonómica, ubicación de colecta, y sube las imágenes correspondientes."
    },
    {
      question: "¿Cómo subo imágenes de los especímenes?",
      answer: "En el formulario de especímenes, encontrarás una sección para cargar imágenes. Puedes arrastrar y soltar archivos o hacer clic para seleccionarlos. Se aceptan formatos JPG, PNG. El tamaño máximo por imagen es de 10MB."
    },
    {
      question: "¿Qué información es obligatoria para cada espécimen?",
      answer: "Los campos obligatorios incluyen: número de catálogo, familia, nombre científico, fecha de colecta, colector, y ubicación (departamento, provincia, distrito). Las coordenadas GPS y las imágenes son altamente recomendadas."
    },
    {
      question: "¿Cómo busco especímenes en la base de datos?",
      answer: "Utiliza la barra de búsqueda en la página principal o en el módulo de especímenes. Puedes buscar por nombre científico, familia, colector, número de catálogo, o usar los filtros avanzados para búsquedas más específicas."
    },
    {
      question: "¿Puedo editar un espécimen después de crearlo?",
      answer: "Sí, si tienes los permisos necesarios. Ve al detalle del espécimen y haz clic en el botón 'Editar'. Los cambios quedarán registrados en el historial del espécimen."
    },
    {
      question: "¿Cómo exporto datos del herbario?",
      answer: "En el módulo de especímenes, usa el botón 'Exportar' para descargar los datos en formato Excel o CSV. Puedes aplicar filtros antes de exportar para obtener solo los datos que necesitas."
    },
    {
      question: "¿Qué hago si olvidé mi contraseña?",
      answer: "En la página de inicio de sesión, haz clic en '¿Olvidaste tu contraseña?'. Ingresa tu email y recibirás instrucciones para restablecerla. Si no recibes el correo, contacta al administrador."
    },
    {
      question: "¿Cómo puedo verificar un espécimen?",
      answer: "Solo los usuarios con rol de especialista o administrador pueden verificar especímenes. En el detalle del espécimen, usa el botón 'Verificar' después de revisar toda la información."
    }
  ]

  const guides = [
    {
      title: "Registro de Especímenes",
      icon: IconPlant,
      steps: [
        "Accede al módulo de Especímenes",
        "Haz clic en 'Nuevo Espécimen'",
        "Completa la información taxonómica",
        "Añade datos de colecta y ubicación",
        "Sube las imágenes del espécimen",
        "Guarda el registro"
      ]
    },
    {
      title: "Carga de Imágenes",
      icon: IconCamera,
      steps: [
        "Prepara las imágenes en formato JPG o PNG",
        "Verifica que no excedan 10MB cada una",
        "En el formulario, busca la sección de imágenes",
        "Arrastra los archivos o usa el botón de selección",
        "Espera a que se complete la carga",
        "Verifica la vista previa"
      ]
    },
    {
      title: "Búsqueda Avanzada",
      icon: IconSearch,
      steps: [
        "Ve a la sección de búsqueda",
        "Usa los filtros disponibles",
        "Combina múltiples criterios",
        "Aplica rangos de fechas si es necesario",
        "Ejecuta la búsqueda",
        "Exporta los resultados si lo deseas"
      ]
    },
    {
      title: "Georreferenciación",
      icon: IconMapPin,
      steps: [
        "En el formulario de espécimen",
        "Busca la sección de ubicación",
        "Ingresa las coordenadas GPS",
        "O usa el mapa interactivo",
        "Verifica la precisión",
        "Guarda la ubicación"
      ]
    }
  ]

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Centro de Ayuda</h1>
        <p className="text-muted-foreground">
          Encuentra respuestas a tus preguntas y aprende a usar el sistema del herbario
        </p>
      </div>

      {/* Información de Contacto */}
      <Alert className="mb-8 border-green-200 bg-green-50">
        <IconInfoCircle className="h-4 w-4" />
        <AlertTitle>Contacto de Soporte</AlertTitle>
        <AlertDescription>
          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-2">
              <IconUser className="h-4 w-4" />
              <span className="font-medium">{contactInfo.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <IconPhone className="h-4 w-4" />
              <span>{contactInfo.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <IconMail className="h-4 w-4" />
              <a href={`mailto:${contactInfo.email}`} className="text-blue-600 hover:underline">
                {contactInfo.email}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <IconBrandWhatsapp className="h-4 w-4 text-green-600" />
              <a 
                href={`https://wa.me/51${contactInfo.phone}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-green-600 hover:underline"
              >
                WhatsApp: +51 {contactInfo.phone}
              </a>
            </div>
          </div>
        </AlertDescription>
      </Alert>

      {/* Guías Rápidas */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Guías Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guides.map((guide, index) => {
            const Icon = guide.icon
            return (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Icon className="h-5 w-5" />
                    {guide.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="list-decimal list-inside space-y-1 text-sm">
                    {guide.steps.map((step, stepIndex) => (
                      <li key={stepIndex} className="text-muted-foreground">
                        {step}
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Preguntas Frecuentes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconQuestionMark className="h-5 w-5" />
            Preguntas Frecuentes
          </CardTitle>
          <CardDescription>
            Respuestas a las preguntas más comunes sobre el uso del sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Recursos Adicionales */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconBook className="h-5 w-5" />
            Recursos Adicionales
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-medium mb-2">Formatos de Archivo</h3>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              <li>Imágenes: JPG, PNG (máximo 10MB)</li>
              <li>Exportación: Excel (.xlsx), CSV (.csv)</li>
              <li>Importación: Excel con plantilla predefinida</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-medium mb-2">Atajos de Teclado</h3>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              <li><kbd>Ctrl + N</kbd> - Nuevo espécimen</li>
              <li><kbd>Ctrl + S</kbd> - Guardar cambios</li>
              <li><kbd>Ctrl + F</kbd> - Buscar</li>
              <li><kbd>Esc</kbd> - Cerrar diálogos</li>
            </ul>
          </div>

          <div>
            <h3 className="font-medium mb-2">Roles y Permisos</h3>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              <li><strong>Administrador:</strong> Acceso completo al sistema</li>
              <li><strong>Especialista:</strong> Puede verificar y editar especímenes</li>
              <li><strong>Colaborador:</strong> Puede crear y editar sus propios especímenes</li>
              <li><strong>Visitante:</strong> Solo puede ver información pública</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Botón de Soporte Directo */}
      <div className="mt-8 text-center">
        <p className="text-muted-foreground mb-4">
          ¿No encontraste lo que buscabas?
        </p>
        <div className="flex justify-center gap-4">
          <Button 
            variant="outline"
            onClick={() => window.open(`https://wa.me/51${contactInfo.phone}`, '_blank')}
          >
            <IconBrandWhatsapp className="mr-2 h-4 w-4" />
            Contactar por WhatsApp
          </Button>
          <Button
            onClick={() => window.location.href = `mailto:${contactInfo.email}`}
          >
            <IconMail className="mr-2 h-4 w-4" />
            Enviar Email
          </Button>
        </div>
      </div>
    </div>
  )
}