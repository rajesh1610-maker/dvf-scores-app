export type Department = 'Sales' | 'Service' | 'Finance'
export type YesNo = 'Yes' | 'No'
export type ScoreValue = 1 | 2 | 3 | 4 | 5

export interface DVFInputs {
  // Basic Information
  ideaName: string
  submittedBy: string
  department?: Department
  
  // Strategic Alignment
  proposedValueStream: string
  linkedOKR: string
  mapsToStrategicTheme: YesNo
  impactsKeyResult: YesNo
  
  // DVF Scores (1-5 scale) - arrays for multiple questions per category
  desirabilityScores: Record<string, ScoreValue>  // Key: question id, Value: score
  viabilityScores: Record<string, ScoreValue>     // Key: question id, Value: score
  feasibilityScores: Record<string, ScoreValue>   // Key: question id, Value: score
  
  // Supporting Data - arrays for multiple questions per category
  desirabilitySupportingData?: Record<string, string>  // Key: question id, Value: supporting data
  viabilitySupportingData?: Record<string, string>     // Key: question id, Value: supporting data
  feasibilitySupportingData?: Record<string, string>   // Key: question id, Value: supporting data
  
  // Measurable Success Criteria
  measurableSuccessCriteria?: string
}

export interface DVFResults {
  // Weighted Scores
  desirabilityWeighted: number
  viabilityWeighted: number
  feasibilityWeighted: number
  
  // Category Totals
  dPlusVScore: number      // Desirability + Viability weighted scores
  feasibilityScoreOnly: number  // Feasibility weighted score
  
  // Final Metrics
  totalPriorityIndex: number  // D+V Score + Feasibility Score
  finalDecision: string
  gateStatus: string
  
  // Breakdown for display - arrays for multiple questions per category
  breakdown: {
    desirability: Array<{
      id: string
      question: string
      score: number
      weight: number
      weighted: number
    }>
    viability: Array<{
      id: string
      question: string
      score: number
      weight: number
      weighted: number
    }>
    feasibility: Array<{
      id: string
      question: string
      score: number
      weight: number
      weighted: number
    }>
  }
}

export interface EvaluationCriteria {
  category: 'Desirability' | 'Viability' | 'Feasibility'
  question: string
  weight: number
  scoreOptions: {
    label: string
    value: ScoreValue
  }[]
}

