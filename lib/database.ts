import { supabase, Application, Document, BusinessType } from './supabase'

// Business Types
export async function getBusinessTypes() {
  try {
    const { data, error } = await supabase
      .from('business_types')
      .select('*')
      .order('name')

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    return { success: false, error }
  }
}

// Applications
export async function createApplication(
  userId: string,
  businessTypeId: string,
  businessName: string,
  businessAddress: string,
  phone: string,
  email: string,
  notes?: string
) {
  try {
    const { data, error } = await supabase
      .from('applications')
      .insert({
        user_id: userId,
        business_type_id: businessTypeId,
        business_name: businessName,
        business_address: businessAddress,
        phone,
        email,
        notes,
        status: 'draft',
      })
      .select()
      .single()

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    return { success: false, error }
  }
}

export async function submitApplication(applicationId: string) {
  try {
    const { data, error } = await supabase
      .from('applications')
      .update({
        status: 'submitted',
        submitted_at: new Date().toISOString(),
      })
      .eq('id', applicationId)
      .select()
      .single()

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    return { success: false, error }
  }
}

export async function getUserApplications(userId: string) {
  try {
    const { data, error } = await supabase
      .from('applications')
      .select('*, business_types(name, risk_level)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    return { success: false, error }
  }
}

export async function getAllApplications() {
  try {
    const { data, error } = await supabase
      .from('applications')
      .select('*, users(full_name, email), business_types(name, risk_level)')
      .order('created_at', { ascending: false })

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    return { success: false, error }
  }
}

export async function updateApplicationStatus(
  applicationId: string,
  status: 'in_review' | 'approved' | 'rejected',
  reviewedBy: string,
  rejectionReason?: string
) {
  try {
    const { data, error } = await supabase
      .from('applications')
      .update({
        status,
        reviewed_at: new Date().toISOString(),
        reviewed_by: reviewedBy,
        rejection_reason: rejectionReason,
      })
      .eq('id', applicationId)
      .select()
      .single()

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    return { success: false, error }
  }
}

// Documents
export async function uploadDocument(
  applicationId: string,
  documentType: string,
  fileName: string,
  fileSize: number,
  fileUrl: string
) {
  try {
    const { data, error } = await supabase
      .from('documents')
      .insert({
        application_id: applicationId,
        document_type: documentType,
        file_name: fileName,
        file_size: fileSize,
        file_url: fileUrl,
        status: 'pending',
      })
      .select()
      .single()

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    return { success: false, error }
  }
}

export async function getApplicationDocuments(applicationId: string) {
  try {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('application_id', applicationId)
      .order('uploaded_at', { ascending: false })

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    return { success: false, error }
  }
}

export async function verifyDocument(
  documentId: string,
  verifiedBy: string,
  notes?: string
) {
  try {
    const { data, error } = await supabase
      .from('documents')
      .update({
        status: 'verified',
        verified_at: new Date().toISOString(),
        verified_by: verifiedBy,
        notes,
      })
      .eq('id', documentId)
      .select()
      .single()

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    return { success: false, error }
  }
}

export async function rejectDocument(
  documentId: string,
  verifiedBy: string,
  notes: string
) {
  try {
    const { data, error } = await supabase
      .from('documents')
      .update({
        status: 'rejected',
        verified_at: new Date().toISOString(),
        verified_by: verifiedBy,
        notes,
      })
      .eq('id', documentId)
      .select()
      .single()

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    return { success: false, error }
  }
}
