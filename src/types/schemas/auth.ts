// src/types/schemas/auth.ts
import { z } from 'zod'

// Schema de validación para login
export const loginSchema = z.object({
  email: z.string()
    .email('Email inválido')
    .toLowerCase(),
  password: z.string()
    .min(1, 'Contraseña requerida')
})

// Schema para registro
export const registerSchema = z.object({
  email: z.string()
    .email('Email inválido')
    .toLowerCase(),
  username: z.string()
    .min(3, 'Mínimo 3 caracteres')
    .regex(/^[a-zA-Z0-9_]+$/, 'Solo letras, números y guiones bajos'),
  firstName: z.string()
    .min(2, 'Nombre requerido'),
  lastName: z.string()
    .min(2, 'Apellido requerido'),
  documentType: z.enum(['DNI', 'CE', 'PASSPORT', 'RUC']).optional(),
  documentNumber: z.string()
    .regex(/^[A-Z0-9]+$/, 'Solo letras mayúsculas y números')
    .optional(),
  birthDate: z.date().optional(),
  password: z.string()
    .min(8, 'Mínimo 8 caracteres')
    .regex(/[A-Z]/, 'Debe contener una mayúscula')
    .regex(/[a-z]/, 'Debe contener una minúscula')
    .regex(/[0-9]/, 'Debe contener un número')
    .regex(/[^A-Za-z0-9]/, 'Debe contener un carácter especial'),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"]
})

// Tipos inferidos
export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>

// Tipo para sesión de usuario
export interface SessionUser {
  id: string
  email: string
  name: string
  role: string
}