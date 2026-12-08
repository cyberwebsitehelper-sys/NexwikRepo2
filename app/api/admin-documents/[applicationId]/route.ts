import { NextRequest, NextResponse } from 'next/server'
import { getAuthorizedAdmin } from '@/lib/admin-auth'
import { getMerchantDocuments } from '@/lib/nexwik-admin-data'
import { privateDocumentUrl } from '@/lib/private-documents'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const noStore = { 'Cache-Control': 'private, no-store' }

export async function GET(request: NextRequest, { params }: { params: Promise<{ applicationId: string }> }) {
  try {
    const admin = await getAuthorizedAdmin(request.headers)
    if (!admin) return NextResponse.json({ error: 'Administrator sign-in required.' }, { status: 401, headers: noStore })

    const { applicationId } = await params
    const documentId = request.nextUrl.searchParams.get('documentId')
    if (!uuid.test(applicationId) || (documentId !== null && !uuid.test(documentId))) {
      return NextResponse.json({ error: 'Invalid application or document ID.' }, { status: 400, headers: noStore })
    }

    const documents = await getMerchantDocuments(applicationId)
    if (!documents) return NextResponse.json({ error: 'Application not found.' }, { status: 404, headers: noStore })

    if (documentId !== null) {
      const document = documents.find((item) => item && item.id === documentId)
      if (!document || typeof document.publicId !== 'string' || !document.publicId.startsWith(`nexwik/onboarding/${applicationId}/`) || document.resourceType !== 'raw' || typeof document.format !== 'string' || !/^[a-z0-9]{1,8}$/i.test(document.format)) {
        return NextResponse.json({ error: 'Document not found or unavailable.' }, { status: 404, headers: noStore })
      }
      return NextResponse.redirect(privateDocumentUrl(document), { status: 302, headers: noStore })
    }

    const items = documents.filter((item) => item && typeof item.id === 'string' && uuid.test(item.id)).map((item) => ({
      id: item.id,
      name: typeof item.name === 'string' ? item.name.slice(0, 200) : 'Document',
      slot: typeof item.slot === 'string' ? item.slot.slice(0, 200) : '',
      size: typeof item.size === 'number' && Number.isFinite(item.size) ? item.size : null,
      uploadedAt: item.uploadedAt instanceof Date && !Number.isNaN(item.uploadedAt.getTime()) ? item.uploadedAt.toISOString() : null,
      reviewStatus: ['pending', 'approved', 'rejected'].includes(item.review_status) ? item.review_status : 'unavailable',
    }))
    return NextResponse.json({ documents: items }, { headers: noStore })
  } catch (error) {
    console.error('Admin document access failed:', error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json({ error: 'Documents are temporarily unavailable. Please try again.' }, { status: 503, headers: noStore })
  }
}
