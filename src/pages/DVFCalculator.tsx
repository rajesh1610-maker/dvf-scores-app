import { useState } from 'react'
import DVFCalculatorForm from '@/components/DVFCalculatorForm'
import DVFResults from '@/components/DVFResults'
import { DVFInputs, DVFResults as DVFResultsType, ScoreValue } from '@/types/dvf'
import dvfQuestions from '@/data/dvfQuestions.json'

const DVFCalculator = () => {
  const [results, setResults] = useState<DVFResultsType | null>(null)
  const [inputs, setInputs] = useState<DVFInputs | null>(null)
  const [hasCalculatedScores, setHasCalculatedScores] = useState(false)
  
  // Initialize default scores for all questions
  const getDefaultScores = () => {
    const desirabilityScores: Record<string, ScoreValue> = {}
    const viabilityScores: Record<string, ScoreValue> = {}
    const feasibilityScores: Record<string, ScoreValue> = {}
    
    dvfQuestions.desirability.forEach(q => {
      desirabilityScores[q.id] = 3
    })
    dvfQuestions.viability.forEach(q => {
      viabilityScores[q.id] = 3
    })
    dvfQuestions.feasibility.forEach(q => {
      feasibilityScores[q.id] = 3
    })
    
    return { desirabilityScores, viabilityScores, feasibilityScores }
  }
  
  // Preserve form data so it persists when switching between form and results
  const [formData, setFormData] = useState<DVFInputs>({
    ideaName: '',
    submittedBy: '',
    proposedValueStream: '',
    linkedOKR: '',
    mapsToStrategicTheme: 'No',
    impactsKeyResult: 'No',
    ...getDefaultScores(),
    desirabilitySupportingData: {},
    viabilitySupportingData: {},
    feasibilitySupportingData: {},
    measurableSuccessCriteria: '',
  })

  const handleCalculate = (calculatedResults: DVFResultsType, userInputs: DVFInputs) => {
    setResults(calculatedResults)
    setInputs(userInputs)
    setHasCalculatedScores(true)
    // Update formData to preserve the values
    setFormData(userInputs)
  }

  const handleReset = () => {
    setResults(null)
    setInputs(null)
    setHasCalculatedScores(false)
    // Keep formData so the form fields are preserved when going back
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {!results ? (
          <DVFCalculatorForm 
            onCalculate={handleCalculate}
            initialFormData={formData}
            onFormDataChange={setFormData}
            hasCalculatedScores={hasCalculatedScores}
          />
        ) : (
          <DVFResults 
            results={results} 
            inputs={inputs}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  )
}

export default DVFCalculator

