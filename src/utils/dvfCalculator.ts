import { DVFInputs, DVFResults } from '@/types/dvf'
import dvfQuestions from '@/data/dvfQuestions.json'

/**
 * Calculate DVF Scores based on user inputs
 * 
 * Formula:
 * - For each category, sum all weighted scores (score * weight) for all questions
 * - Desirability Weighted = Sum of all desirability question scores * their weights
 * - Viability Weighted = Sum of all viability question scores * their weights
 * - Feasibility Weighted = Sum of all feasibility question scores * their weights
 * - D+V Score = Desirability Weighted + Viability Weighted
 * - Total Priority Index (PI) = D+V Score + Feasibility Weighted
 */
export function calculateDVFScores(inputs: DVFInputs): DVFResults {
  // Calculate breakdown for each category
  const desirabilityBreakdown = dvfQuestions.desirability.map(q => {
    const score = inputs.desirabilityScores[q.id] || 3 // Default to 3 if not provided
    return {
      id: q.id,
      question: q.question,
      score,
      weight: q.weight,
      weighted: score * q.weight,
    }
  })

  const viabilityBreakdown = dvfQuestions.viability.map(q => {
    const score = inputs.viabilityScores[q.id] || 3 // Default to 3 if not provided
    return {
      id: q.id,
      question: q.question,
      score,
      weight: q.weight,
      weighted: score * q.weight,
    }
  })

  const feasibilityBreakdown = dvfQuestions.feasibility.map(q => {
    const score = inputs.feasibilityScores[q.id] || 3 // Default to 3 if not provided
    return {
      id: q.id,
      question: q.question,
      score,
      weight: q.weight,
      weighted: score * q.weight,
    }
  })

  // Calculate total weighted scores for each category
  const desirabilityWeighted = desirabilityBreakdown.reduce((sum, q) => sum + q.weighted, 0)
  const viabilityWeighted = viabilityBreakdown.reduce((sum, q) => sum + q.weighted, 0)
  const feasibilityWeighted = feasibilityBreakdown.reduce((sum, q) => sum + q.weighted, 0)
  
  // Calculate category totals
  const dPlusVScore = desirabilityWeighted + viabilityWeighted
  const feasibilityScoreOnly = feasibilityWeighted
  
  // Calculate Total Priority Index
  const totalPriorityIndex = dPlusVScore + feasibilityScoreOnly
  
  // Determine Gate Status based on Strategic Criteria
  let gateStatus = 'REVIEW'
  if (inputs.mapsToStrategicTheme === 'Yes' && inputs.impactsKeyResult === 'Yes') {
    gateStatus = 'PROCEED'
  } else if (inputs.mapsToStrategicTheme === 'No' && inputs.impactsKeyResult === 'No') {
    gateStatus = 'HOLD'
  }
  
  // Determine Final Decision based on Total Priority Index thresholds
  let finalDecision = ''
  if (totalPriorityIndex >= 40) {
    finalDecision = 'APPROVED: Launch Product/Feature'
  } else if (totalPriorityIndex >= 30) {
    finalDecision = 'CONDITIONAL: Proceed with modifications'
  } else if (totalPriorityIndex >= 20) {
    finalDecision = 'REVIEW: Needs further evaluation'
  } else {
    finalDecision = 'REJECTED: Does not meet criteria'
  }

  return {
    desirabilityWeighted,
    viabilityWeighted,
    feasibilityWeighted,
    dPlusVScore,
    feasibilityScoreOnly,
    totalPriorityIndex,
    finalDecision,
    gateStatus,
    breakdown: {
      desirability: desirabilityBreakdown,
      viability: viabilityBreakdown,
      feasibility: feasibilityBreakdown,
    },
  }
}

