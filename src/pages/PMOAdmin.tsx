import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { getApprovedBusinessCases, getBusinessCaseById, downloadBusinessCase, BusinessCase } from '@/utils/businessCaseGenerator'
import { FileText, Download, Eye, Calendar, User } from 'lucide-react'

const PMOAdmin = () => {
  const [businessCases, setBusinessCases] = useState<BusinessCase[]>([])
  const [selectedCase, setSelectedCase] = useState<BusinessCase | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list')

  useEffect(() => {
    loadBusinessCases()
  }, [])

  const loadBusinessCases = () => {
    const cases = getApprovedBusinessCases()
    // Sort by date, newest first
    cases.sort((a, b) => new Date(b.submittedDate).getTime() - new Date(a.submittedDate).getTime())
    setBusinessCases(cases)
  }

  const handleViewCase = (caseId: string) => {
    const businessCase = getBusinessCaseById(caseId)
    if (businessCase) {
      setSelectedCase(businessCase)
      setViewMode('detail')
    }
  }

  const handleDownloadCase = (businessCase: BusinessCase) => {
    downloadBusinessCase(businessCase)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-[#E6F9F5] text-[#007161] border-[#00B194]'
      case 'pending':
        return 'bg-[#FFF8E6] text-[#DAAA00] border-[#DAAA00]'
      default:
        return 'bg-[#F5F0F0] text-[#3F2021] border-[#3F2021]'
    }
  }

  if (viewMode === 'detail' && selectedCase) {
    return (
      <div className="max-w-5xl mx-auto" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
        <div className="bg-white rounded-lg shadow-sm border border-[#D9D9D6] p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <Button
                onClick={() => {
                  setViewMode('list')
                  setSelectedCase(null)
                }}
                className="mb-4 border border-[#D9D9D6] text-[#63666A] hover:bg-[#F5F5F5] hover:border-[#00B194] hover:text-[#00B194]"
                style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
              >
                ← Back to List
              </Button>
              <h2 className="text-2xl font-semibold text-[#63666A]">{selectedCase.ideaName}</h2>
            </div>
            <Button
              onClick={() => handleDownloadCase(selectedCase)}
              className="bg-[#00B194] hover:bg-[#007161] text-white font-semibold px-4 py-2 rounded-md transition-colors duration-200 flex items-center gap-2"
              style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
            >
              <Download size={18} />
              Download
            </Button>
          </div>

          <div className="mb-6 p-4 bg-[#F5F5F5] rounded-md border border-[#D9D9D6]">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-[#97999B]">Submitted By:</span>{' '}
                <span className="text-[#63666A]">{selectedCase.submittedBy}</span>
              </div>
              <div>
                <span className="font-medium text-[#97999B]">Date:</span>{' '}
                <span className="text-[#63666A]">{formatDate(selectedCase.submittedDate)}</span>
              </div>
              <div>
                <span className="font-medium text-[#97999B]">Priority Index:</span>{' '}
                <span className="text-[#63666A] font-bold">{selectedCase.totalPriorityIndex.toFixed(1)}</span>
              </div>
              <div>
                <span className="font-medium text-[#97999B]">Status:</span>{' '}
                <span className={`px-2 py-1 rounded border text-xs font-semibold ${getStatusBadgeColor(selectedCase.status)}`}>
                  {selectedCase.status.toUpperCase()}
                </span>
              </div>
              <div>
                <span className="font-medium text-[#97999B]">Gate Status:</span>{' '}
                <span className="text-[#63666A]">{selectedCase.gateStatus}</span>
              </div>
              <div>
                <span className="font-medium text-[#97999B]">Decision:</span>{' '}
                <span className="text-[#63666A]">{selectedCase.finalDecision}</span>
              </div>
            </div>
          </div>

          <div className="prose max-w-none">
            <div className="bg-white p-6 rounded-md border border-[#D9D9D6]">
              <pre className="whitespace-pre-wrap text-sm text-[#63666A] font-mono" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                {selectedCase.markdownContent}
              </pre>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
      <div className="bg-white rounded-lg shadow-sm border border-[#D9D9D6] p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-semibold text-[#63666A] mb-2">PMO Admin - Business Cases</h1>
            <p className="text-[#97999B]">View and manage approved business cases</p>
          </div>
          <div className="text-sm text-[#97999B]">
            Total Approved: <span className="font-semibold text-[#63666A]">{businessCases.length}</span>
          </div>
        </div>

        {businessCases.length === 0 ? (
          <div className="text-center py-12">
            <FileText size={48} className="mx-auto text-[#D9D9D6] mb-4" />
            <p className="text-[#97999B] text-lg">No approved business cases found.</p>
            <p className="text-[#97999B] text-sm mt-2">Business cases will appear here once they are approved through the evaluation form.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {businessCases.map((businessCase) => (
              <div
                key={businessCase.id}
                className="bg-white border border-[#D9D9D6] rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-semibold text-[#63666A]">{businessCase.ideaName}</h3>
                      <span className={`px-2 py-1 rounded border text-xs font-semibold ${getStatusBadgeColor(businessCase.status)}`}>
                        {businessCase.status.toUpperCase()}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-4">
                      <div className="flex items-center gap-2 text-[#97999B]">
                        <User size={16} />
                        <span>{businessCase.submittedBy}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[#97999B]">
                        <Calendar size={16} />
                        <span>{formatDate(businessCase.submittedDate)}</span>
                      </div>
                      <div className="text-[#97999B]">
                        <span className="font-medium">Priority Index: </span>
                        <span className="font-bold text-[#007161]">{businessCase.totalPriorityIndex.toFixed(1)}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="px-2 py-1 bg-[#F5F5F5] rounded text-[#63666A]">
                        Gate: {businessCase.gateStatus}
                      </span>
                      <span className="px-2 py-1 bg-[#F5F5F5] rounded text-[#63666A]">
                        {businessCase.finalDecision}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <Button
                      onClick={() => handleViewCase(businessCase.id)}
                      className="bg-[#00B194] hover:bg-[#007161] text-white font-semibold px-4 py-2 rounded-md transition-colors duration-200 flex items-center gap-2"
                      style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
                    >
                      <Eye size={18} />
                      View
                    </Button>
                    <Button
                      onClick={() => handleDownloadCase(businessCase)}
                      className="border border-[#D9D9D6] text-[#63666A] hover:bg-[#F5F5F5] hover:border-[#00B194] hover:text-[#00B194] font-semibold px-4 py-2 rounded-md transition-colors duration-200 flex items-center gap-2"
                      style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
                    >
                      <Download size={18} />
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default PMOAdmin

