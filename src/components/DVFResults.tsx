import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { DVFResults as DVFResultsType, DVFInputs } from '@/types/dvf'
import { saveBusinessCase } from '@/utils/businessCaseGenerator'

interface DVFResultsProps {
  results: DVFResultsType
  inputs: DVFInputs | null
  onReset: () => void
}

const DVFResults = ({ results, inputs, onReset }: DVFResultsProps) => {
  const [isGeneratingBusinessCase, setIsGeneratingBusinessCase] = useState(false)

  const handleGenerateBusinessCase = async () => {
    if (!inputs) {
      alert('Input data is missing. Please go back and recalculate.')
      return
    }

    setIsGeneratingBusinessCase(true)

    try {
      // Generate and save business case
      const businessCase = saveBusinessCase(inputs, results)
      
      // Show success message
      alert(`Business case generated successfully!\n\nID: ${businessCase.id}\nStatus: ${businessCase.status}\n\nThe business case has been saved and is available for PMO admin review.`)
    } catch (error) {
      console.error('Error generating business case:', error)
      alert('An error occurred while generating the business case. Please try again.')
    } finally {
      setIsGeneratingBusinessCase(false)
    }
  }
  const getScoreColor = (score: number) => {
    if (score >= 40) return 'text-[#007161]' // Deep Green
    if (score >= 30) return 'text-[#DAAA00]' // Burnt Orange
    if (score >= 20) return 'text-[#FFB81C]' // Yellow
    return 'text-[#3F2021]' // Dark Crimson
  }

  const getScoreBgColor = (score: number) => {
    if (score >= 40) return 'bg-[#E6F9F5] border-[#00B194]'
    if (score >= 30) return 'bg-[#FFF8E6] border-[#DAAA00]'
    if (score >= 20) return 'bg-[#FFFBF0] border-[#FFB81C]'
    return 'bg-[#F5F0F0] border-[#3F2021]'
  }

  const getGateStatusColor = (status: string) => {
    if (status === 'PROCEED') return 'text-[#007161] bg-[#E6F9F5] border-[#00B194]'
    if (status === 'REVIEW') return 'text-[#DAAA00] bg-[#FFF8E6] border-[#DAAA00]'
    return 'text-[#3F2021] bg-[#F5F0F0] border-[#3F2021]'
  }

  const getDecisionColor = (decision: string) => {
    if (decision.includes('APPROVED')) return 'text-[#007161] bg-[#E6F9F5] border-[#00B194]'
    if (decision.includes('CONDITIONAL')) return 'text-[#DAAA00] bg-[#FFF8E6] border-[#DAAA00]'
    if (decision.includes('REVIEW')) return 'text-[#FFB81C] bg-[#FFFBF0] border-[#FFB81C]'
    return 'text-[#3F2021] bg-[#F5F0F0] border-[#3F2021]'
  }

  return (
    <div className="space-y-6" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
      <div className="bg-white rounded-lg shadow-sm border border-[#D9D9D6] p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-[#63666A]" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>DVF Scores Results</h2>
          <div className="flex gap-3">
            <Button 
              type="button"
              onClick={handleGenerateBusinessCase}
              disabled={isGeneratingBusinessCase}
              className="bg-[#63666A] hover:bg-[#97999B] text-white font-semibold px-6 py-2 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
            >
              {isGeneratingBusinessCase ? 'Generating...' : 'Generate Business Case'}
            </Button>
            <Button 
              onClick={onReset} 
              className="border border-[#D9D9D6] text-[#63666A] hover:bg-[#F5F5F5] hover:border-[#00B194] hover:text-[#00B194]"
              style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
            >
              Calculate Again
            </Button>
          </div>
        </div>

        {/* Input Summary */}
        {inputs && (
          <div className="mb-6 p-4 bg-[#F5F5F5] rounded-md border border-[#D9D9D6]">
            <h3 className="text-sm font-semibold text-[#63666A] mb-3" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>Input Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="font-medium text-[#97999B]">Idea Name:</span>{' '}
                <span className="text-[#63666A]">{inputs.ideaName}</span>
              </div>
              <div>
                <span className="font-medium text-[#97999B]">Submitted By:</span>{' '}
                <span className="text-[#63666A]">{inputs.submittedBy}</span>
              </div>
              <div>
                <span className="font-medium text-[#97999B]">Value Stream:</span>{' '}
                <span className="text-[#63666A]">{inputs.proposedValueStream}</span>
              </div>
              <div>
                <span className="font-medium text-[#97999B]">Linked OKR:</span>{' '}
                <span className="text-[#63666A]">{inputs.linkedOKR}</span>
              </div>
            </div>
          </div>
        )}

        {/* Gate Status */}
        <div className={`mb-6 p-4 rounded-md border-2 ${getGateStatusColor(results.gateStatus)}`} style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-1">Gate Status</h3>
              <p className="text-sm opacity-80">
                Strategic Criteria: Maps to Strategic Theme: {inputs?.mapsToStrategicTheme}, 
                Impacts Key Result: {inputs?.impactsKeyResult}
              </p>
            </div>
            <div className="text-2xl font-bold">{results.gateStatus}</div>
          </div>
        </div>

        {/* DVF Breakdown */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-4 text-[#63666A]" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>DVF Score Breakdown</h3>
          <div className="space-y-6">
            {/* Desirability */}
            <div className="bg-[#E6F9F5] p-4 rounded-lg border border-[#B3F0E6]">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-1 bg-[#00B194]"></div>
                <h4 className="font-semibold text-[#007161] mb-4 text-lg" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>Desirability</h4>
              </div>
              <div className="space-y-4">
                {results.breakdown.desirability.map((item, index) => (
                  <div key={item.id} className={index > 0 ? 'pt-4 border-t border-[#B3F0E6]' : ''}>
                    <p className="text-xs text-[#97999B] mb-2">{item.question}</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#63666A]">Score:</span>
                        <span className="font-medium text-[#63666A]">{item.score}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#63666A]">Weight:</span>
                        <span className="font-medium text-[#63666A]">{item.weight}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-[#B3F0E6]">
                        <span className="font-semibold text-[#007161]">Weighted:</span>
                        <span className="font-bold text-[#007161]">{item.weighted.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="pt-4 border-t-2 border-[#00B194] mt-4">
                  <div className="flex justify-between">
                    <span className="font-bold text-[#007161] text-base">Total Desirability:</span>
                    <span className="font-bold text-[#007161] text-lg">{results.desirabilityWeighted.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Viability */}
            <div className="bg-[#E6F9F5] p-4 rounded-lg border border-[#B3F0E6]">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-1 bg-[#00B194]"></div>
                <h4 className="font-semibold text-[#007161] mb-4 text-lg" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>Viability</h4>
              </div>
              <div className="space-y-4">
                {results.breakdown.viability.map((item, index) => (
                  <div key={item.id} className={index > 0 ? 'pt-4 border-t border-[#B3F0E6]' : ''}>
                    <p className="text-xs text-[#97999B] mb-2">{item.question}</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#63666A]">Score:</span>
                        <span className="font-medium text-[#63666A]">{item.score}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#63666A]">Weight:</span>
                        <span className="font-medium text-[#63666A]">{item.weight}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-[#B3F0E6]">
                        <span className="font-semibold text-[#007161]">Weighted:</span>
                        <span className="font-bold text-[#007161]">{item.weighted.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="pt-4 border-t-2 border-[#00B194] mt-4">
                  <div className="flex justify-between">
                    <span className="font-bold text-[#007161] text-base">Total Viability:</span>
                    <span className="font-bold text-[#007161] text-lg">{results.viabilityWeighted.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Feasibility */}
            <div className="bg-[#E6F9F5] p-4 rounded-lg border border-[#B3F0E6]">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-1 bg-[#00B194]"></div>
                <h4 className="font-semibold text-[#007161] mb-4 text-lg" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>Feasibility</h4>
              </div>
              <div className="space-y-4">
                {results.breakdown.feasibility.map((item, index) => (
                  <div key={item.id} className={index > 0 ? 'pt-4 border-t border-[#B3F0E6]' : ''}>
                    <p className="text-xs text-[#97999B] mb-2">{item.question}</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#63666A]">Score:</span>
                        <span className="font-medium text-[#63666A]">{item.score}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#63666A]">Weight:</span>
                        <span className="font-medium text-[#63666A]">{item.weight}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-[#B3F0E6]">
                        <span className="font-semibold text-[#007161]">Weighted:</span>
                        <span className="font-bold text-[#007161]">{item.weighted.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="pt-4 border-t-2 border-[#00B194] mt-4">
                  <div className="flex justify-between">
                    <span className="font-bold text-[#007161] text-base">Total Feasibility:</span>
                    <span className="font-bold text-[#007161] text-lg">{results.feasibilityWeighted.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-4 text-[#63666A]" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>Calculated Metrics</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[#F5F5F5] rounded-lg border border-[#D9D9D6]">
              <div className="text-sm text-[#97999B] mb-1">D+V Score Only</div>
              <div className="text-2xl font-bold text-[#63666A]">
                {results.dPlusVScore.toFixed(1)}
              </div>
              <div className="text-xs text-[#97999B] mt-1">
                Desirability ({results.desirabilityWeighted.toFixed(1)}) + 
                Viability ({results.viabilityWeighted.toFixed(1)})
              </div>
            </div>

            <div className="p-4 bg-[#F5F5F5] rounded-lg border border-[#D9D9D6]">
              <div className="text-sm text-[#97999B] mb-1">Feasibility Score Only</div>
              <div className="text-2xl font-bold text-[#63666A]">
                {results.feasibilityScoreOnly.toFixed(1)}
              </div>
              <div className="text-xs text-[#97999B] mt-1">
                Feasibility Weighted Score
              </div>
            </div>
          </div>
        </div>

        {/* Total Priority Index */}
        <div className={`mb-6 p-6 rounded-lg border-2 ${getScoreBgColor(results.totalPriorityIndex)}`}>
          <h3 className="text-xl font-semibold mb-2">Total Priority Index (PI)</h3>
          <p className={`text-5xl font-bold ${getScoreColor(results.totalPriorityIndex)}`}>
            {results.totalPriorityIndex.toFixed(1)}
          </p>
          <p className="text-sm text-gray-600 mt-2">
            D+V Score ({results.dPlusVScore.toFixed(1)}) + Feasibility Score ({results.feasibilityScoreOnly.toFixed(1)})
          </p>
        </div>

        {/* Final Decision */}
        <div className={`p-6 rounded-lg border-2 ${getDecisionColor(results.finalDecision)}`}>
          <h3 className="text-xl font-semibold mb-2">Final Decision</h3>
          <p className="text-2xl font-bold">{results.finalDecision}</p>
          <p className="text-sm opacity-80 mt-2">
            Based on Total Priority Index threshold evaluation
          </p>
        </div>
      </div>
    </div>
  )
}

export default DVFResults
