import { DVFInputs, DVFResults } from '@/types/dvf'
import dvfQuestions from '@/data/dvfQuestions.json'

export interface BusinessCase {
  id: string
  ideaName: string
  submittedBy: string
  submittedDate: string
  status: 'approved' | 'pending' | 'rejected'
  totalPriorityIndex: number
  finalDecision: string
  gateStatus: string
  markdownContent: string
}

/**
 * Generate markdown business case document from form inputs and results
 */
export function generateBusinessCaseMarkdown(
  inputs: DVFInputs,
  results: DVFResults
): string {
  const date = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  let markdown = `# Business Case: ${inputs.ideaName}\n\n`
  markdown += `**Submitted By:** ${inputs.submittedBy}\n`
  markdown += `**Date:** ${date}\n`
  markdown += `**Status:** ${results.finalDecision}\n`
  markdown += `**Gate Status:** ${results.gateStatus}\n\n`
  markdown += `---\n\n`

  // Request Information
  markdown += `## Request Information\n\n`
  markdown += `- **Idea Name/Description:** ${inputs.ideaName}\n`
  markdown += `- **Submitted By:** ${inputs.submittedBy}\n`
  markdown += `- **Proposed Value Stream:** ${inputs.proposedValueStream}\n`
  markdown += `- **Linked OKR:** ${inputs.linkedOKR}\n`
  markdown += `- **Maps to Strategic Theme:** ${inputs.mapsToStrategicTheme}\n`
  markdown += `- **Impacts Key Result:** ${inputs.impactsKeyResult}\n\n`
  markdown += `---\n\n`

  // DVF Scoring Summary
  markdown += `## DVF Scoring Summary\n\n`
  markdown += `### Overall Scores\n\n`
  markdown += `- **Total Priority Index (PI):** ${results.totalPriorityIndex.toFixed(1)}\n`
  markdown += `- **D+V Score:** ${results.dPlusVScore.toFixed(1)}\n`
  markdown += `- **Feasibility Score:** ${results.feasibilityScoreOnly.toFixed(1)}\n`
  markdown += `- **Final Decision:** ${results.finalDecision}\n\n`
  markdown += `---\n\n`

  // Desirability Section
  markdown += `## Desirability Analysis\n\n`
  markdown += `**Total Desirability Score:** ${results.desirabilityWeighted.toFixed(1)}\n\n`
  
  dvfQuestions.desirability.forEach((question, index) => {
    const score = inputs.desirabilityScores[question.id] || 3
    const supportingData = (inputs.desirabilitySupportingData || {})[question.id] || ''
    
    markdown += `### ${question.question}\n\n`
    markdown += `- **Score:** ${score}/5\n`
    markdown += `- **Weight:** ${question.weight}\n`
    markdown += `- **Weighted Score:** ${(score * question.weight).toFixed(1)}\n`
    
    if (supportingData) {
      markdown += `\n**Supporting Data:**\n${supportingData}\n`
    }
    markdown += `\n`
  })
  markdown += `---\n\n`

  // Viability Section
  markdown += `## Viability Analysis\n\n`
  markdown += `**Total Viability Score:** ${results.viabilityWeighted.toFixed(1)}\n\n`
  
  dvfQuestions.viability.forEach((question, index) => {
    const score = inputs.viabilityScores[question.id] || 3
    const supportingData = (inputs.viabilitySupportingData || {})[question.id] || ''
    
    markdown += `### ${question.question}\n\n`
    markdown += `- **Score:** ${score}/5\n`
    markdown += `- **Weight:** ${question.weight}\n`
    markdown += `- **Weighted Score:** ${(score * question.weight).toFixed(1)}\n`
    
    if (supportingData) {
      markdown += `\n**Supporting Data:**\n${supportingData}\n`
    }
    markdown += `\n`
  })
  markdown += `---\n\n`

  // Feasibility Section
  markdown += `## Feasibility Analysis\n\n`
  markdown += `**Total Feasibility Score:** ${results.feasibilityWeighted.toFixed(1)}\n\n`
  
  dvfQuestions.feasibility.forEach((question, index) => {
    const score = inputs.feasibilityScores[question.id] || 3
    const supportingData = (inputs.feasibilitySupportingData || {})[question.id] || ''
    
    markdown += `### ${question.question}\n\n`
    markdown += `- **Score:** ${score}/5\n`
    markdown += `- **Weight:** ${question.weight}\n`
    markdown += `- **Weighted Score:** ${(score * question.weight).toFixed(1)}\n`
    
    if (supportingData) {
      markdown += `\n**Supporting Data:**\n${supportingData}\n`
    }
    markdown += `\n`
  })
  markdown += `---\n\n`

  // Conclusion
  markdown += `## Conclusion\n\n`
  markdown += `Based on the DVF evaluation:\n\n`
  markdown += `- **Gate Status:** ${results.gateStatus}\n`
  markdown += `- **Final Decision:** ${results.finalDecision}\n`
  markdown += `- **Total Priority Index:** ${results.totalPriorityIndex.toFixed(1)}\n\n`
  
  if (results.totalPriorityIndex >= 40) {
    markdown += `This idea has been **approved** and is recommended for launch.\n`
  } else if (results.totalPriorityIndex >= 30) {
    markdown += `This idea is **conditionally approved** and may proceed with modifications.\n`
  } else if (results.totalPriorityIndex >= 20) {
    markdown += `This idea requires **further review** before proceeding.\n`
  } else {
    markdown += `This idea **does not meet** the minimum criteria for approval.\n`
  }

  return markdown
}

/**
 * Save business case to storage
 */
export function saveBusinessCase(
  inputs: DVFInputs,
  results: DVFResults
): BusinessCase {
  const markdownContent = generateBusinessCaseMarkdown(inputs, results)
  const businessCase: BusinessCase = {
    id: `bc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    ideaName: inputs.ideaName,
    submittedBy: inputs.submittedBy,
    submittedDate: new Date().toISOString(),
    status: results.finalDecision.includes('APPROVED') ? 'approved' : 
            results.finalDecision.includes('CONDITIONAL') ? 'approved' : 'pending',
    totalPriorityIndex: results.totalPriorityIndex,
    finalDecision: results.finalDecision,
    gateStatus: results.gateStatus,
    markdownContent,
  }

  // Save to localStorage (in a real app, this would be a backend API call)
  const existingCases = getBusinessCases()
  existingCases.push(businessCase)
  localStorage.setItem('businessCases', JSON.stringify(existingCases))

  return businessCase
}

/**
 * Get all business cases from storage
 */
export function getBusinessCases(): BusinessCase[] {
  const stored = localStorage.getItem('businessCases')
  return stored ? JSON.parse(stored) : []
}

/**
 * Get only approved business cases
 */
export function getApprovedBusinessCases(): BusinessCase[] {
  return getBusinessCases().filter(case_ => case_.status === 'approved')
}

/**
 * Get business case by ID
 */
export function getBusinessCaseById(id: string): BusinessCase | undefined {
  return getBusinessCases().find(case_ => case_.id === id)
}

/**
 * Download business case as markdown file
 */
export function downloadBusinessCase(businessCase: BusinessCase) {
  const blob = new Blob([businessCase.markdownContent], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${businessCase.ideaName.replace(/[^a-z0-9]/gi, '_')}_BusinessCase.md`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

