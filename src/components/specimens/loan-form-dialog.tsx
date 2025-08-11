"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { toast } from "sonner"
import { format } from "date-fns"
import { CalendarIcon, Loader2 } from "lucide-react"
import { es } from "date-fns/locale"

import type { Specimen, Loan } from "@/types"
import { createLoan, returnLoan } from "@/app/actions/specimens"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { IconAlertCircle } from "@tabler/icons-react"
import { cn } from "@/lib/utils"

const loanFormSchema = z.object({
  borrowerName: z.string()
    .min(1, "El nombre del prestatario es requerido")
    .max(100, "El nombre no puede tener más de 100 caracteres"),
  institution: z.string()
    .min(1, "La institución es requerida")
    .max(100, "La institución no puede tener más de 100 caracteres"),
  purpose: z.string()
    .min(1, "El propósito es requerido")
    .max(500, "El propósito no puede tener más de 500 caracteres"),
  loanDate: z.date(),
  expectedReturn: z.date(),
  notes: z.string().optional(),
})

type LoanFormValues = z.infer<typeof loanFormSchema>

interface LoanFormDialogProps {
  specimen: Specimen
  loan?: Loan | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function LoanFormDialog({
  specimen,
  loan,
  open,
  onOpenChange,
}: LoanFormDialogProps) {
  const [loading, setLoading] = React.useState(false)
  const router = useRouter()
  const isEditing = !!loan
  
  // Verificar si hay préstamos activos
  const hasActiveLoan = specimen.loans?.some(l => l.status === "ACTIVE")

  const form = useForm<LoanFormValues>({
    resolver: zodResolver(loanFormSchema),
    defaultValues: {
      borrowerName: loan?.borrowerName ?? "",
      institution: loan?.institution ?? "",
      purpose: loan?.purpose ?? "",
      loanDate: loan?.loanDate ? new Date(loan.loanDate) : new Date(),
      expectedReturn: loan?.expectedReturn ? new Date(loan.expectedReturn) : new Date(),
      notes: loan?.notes ?? "",
    },
  })

  React.useEffect(() => {
    if (loan) {
      form.reset({
        borrowerName: loan.borrowerName,
        institution: loan.institution,
        purpose: loan.purpose,
        loanDate: new Date(loan.loanDate),
        expectedReturn: new Date(loan.expectedReturn),
        notes: loan.notes ?? "",
      })
    } else {
      form.reset({
        borrowerName: "",
        institution: "",
        purpose: "",
        loanDate: new Date(),
        expectedReturn: new Date(new Date().setMonth(new Date().getMonth() + 1)), // Un mes por defecto
        notes: "",
      })
    }
  }, [loan, form])

  const onSubmit = async (values: LoanFormValues) => {
    setLoading(true)

    try {
      const result = await createLoan({
        specimenId: specimen.id,
        borrowerName: values.borrowerName,
        institution: values.institution,
        purpose: values.purpose,
        loanDate: values.loanDate.toISOString(),
        expectedReturn: values.expectedReturn.toISOString(),
        notes: values.notes || undefined,
      })

      if (result.success) {
        toast.success("Préstamo registrado correctamente")
        onOpenChange(false)
        form.reset()
        router.refresh()
      } else {
        toast.error(result.error || "Error al registrar el préstamo")
      }
    } catch (error) {
      console.error("Error:", error)
      toast.error("Error inesperado al registrar el préstamo")
    } finally {
      setLoading(false)
    }
  }

  const handleReturn = async () => {
    if (!loan) return
    
    setLoading(true)
    const result = await returnLoan(loan.id)
    
    if (result.success) {
      toast.success("Préstamo marcado como devuelto")
      onOpenChange(false)
      router.refresh()
    } else {
      toast.error(result.error || "Error al marcar el préstamo como devuelto")
    }
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Detalles del Préstamo" : "Nuevo Préstamo"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? `Detalles del préstamo del espécimen ${specimen.catalogNumber}.`
              : `Registrar un nuevo préstamo para el espécimen ${specimen.catalogNumber}.`}
          </DialogDescription>
        </DialogHeader>

        {hasActiveLoan && !isEditing && (
          <Alert>
            <IconAlertCircle className="h-4 w-4" />
            <AlertDescription>
              Este espécimen ya tiene un préstamo activo. Debe devolverse antes de crear uno nuevo.
            </AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="borrowerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre del Prestatario *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="ej: Dr. Juan Pérez"
                        disabled={loading || isEditing}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="institution"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Institución *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="ej: Universidad Nacional"
                        disabled={loading || isEditing}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="purpose"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Propósito del Préstamo *</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Describa el propósito del préstamo (investigación, educación, etc.)"
                      disabled={loading || isEditing}
                      rows={2}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="loanDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Fecha de Préstamo *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                            disabled={loading || isEditing}
                          >
                            {field.value ? (
                              format(field.value, "PPP", { locale: es })
                            ) : (
                              <span>Seleccionar fecha</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date > new Date() || date < new Date("2020-01-01")
                          }
                          captionLayout="dropdown"
                          fromYear={2020}
                          toYear={new Date().getFullYear()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="expectedReturn"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Fecha de Retorno Esperada *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                            disabled={loading || isEditing}
                          >
                            {field.value ? (
                              format(field.value, "PPP", { locale: es })
                            ) : (
                              <span>Seleccionar fecha</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < form.getValues("loanDate")}
                          captionLayout="dropdown"
                          fromYear={2020}
                          toYear={new Date().getFullYear() + 5}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormDescription>
                      Debe ser posterior a la fecha de préstamo
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notas</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      value={field.value ?? ""}
                      placeholder="Observaciones adicionales sobre el préstamo"
                      disabled={loading || isEditing}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancelar
              </Button>
              {isEditing && loan?.status === "ACTIVE" ? (
                <Button
                  type="button"
                  onClick={handleReturn}
                  disabled={loading}
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Marcar como Devuelto
                </Button>
              ) : (
                <Button 
                  type="submit" 
                  disabled={loading || hasActiveLoan || isEditing}
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Registrar Préstamo
                </Button>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}