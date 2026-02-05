import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface User {
  id: string
  email: string
  full_name: string
  role: 'citizen' | 'admin' | 'staff'
  phone?: string
  document_number?: string
  business_name?: string
}

export interface Application {
  id: string
  user_id: string
  business_type_id: string
  status: 'draft' | 'submitted' | 'in_review' | 'approved' | 'rejected'
  reference_number: string
  business_name: string
  business_address: string
  phone: string
  email: string
  notes?: string
  rejection_reason?: string
  created_at: string
  submitted_at?: string
  reviewed_at?: string
  reviewed_by?: string
  updated_at: string
}

export interface Document {
  id: string
  application_id: string
  document_type: string
  file_name: string
  file_size: number
  file_url: string
  status: 'pending' | 'verified' | 'rejected'
  notes?: string
  uploaded_at: string
  verified_at?: string
  verified_by?: string
}

export interface BusinessType {
  id: string
  name: string
  description: string
  risk_level: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  created_at: string
}
