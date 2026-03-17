import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { DVFInputs, DVFResults, ScoreValue, YesNo } from '@/types/dvf'
import { calculateDVFScores } from '@/utils/dvfCalculator'
import { saveBusinessCase } from '@/utils/businessCaseGenerator'
import valueStreamsData from '@/data/valueStreams.json'
import strategicThemesData from '@/data/strategicThemes.json'
import keyResultsData from '@/data/keyResults.json'
import dvfQuestions from '@/data/dvfQuestions.json'
import { Info, Mic, MicOff } from 'lucide-react'

interface DVFCalculatorFormProps {
  onCalculate: (results: DVFResults, inputs: DVFInputs) => void
  initialFormData?: DVFInputs
  onFormDataChange?: (data: DVFInputs) => void
  hasCalculatedScores?: boolean
}

const DVFCalculatorForm = ({ onCalculate, initialFormData, onFormDataChange, hasCalculatedScores = false }: DVFCalculatorFormProps) => {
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

  const [formData, setFormData] = useState<DVFInputs>(
    initialFormData || {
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
    }
  )
  
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isCalculating, setIsCalculating] = useState(false)
  const [isGeneratingBusinessCase, setIsGeneratingBusinessCase] = useState(false)
  const [hasCalculated, setHasCalculated] = useState(hasCalculatedScores)
  const [isListening, setIsListening] = useState(false)
  const [isListeningSupportingData, setIsListeningSupportingData] = useState<Record<string, boolean>>({})
  const [isListeningSuccessCriteria, setIsListeningSuccessCriteria] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const supportingDataRecognitionRefs = useRef<Record<string, SpeechRecognition | null>>({})
  const successCriteriaRecognitionRef = useRef<SpeechRecognition | null>(null)
  const [showTooltip, setShowTooltip] = useState<{
    desirability: boolean
    viability: boolean
    feasibility: boolean
  }>({
    desirability: false,
    viability: false,
    feasibility: false,
  })

  // Sync form data when initialFormData changes (e.g., when returning from results view)
  useEffect(() => {
    if (initialFormData) {
      setFormData(initialFormData)
    }
  }, [initialFormData])

  // Sync hasCalculatedScores prop
  useEffect(() => {
    setHasCalculated(hasCalculatedScores)
  }, [hasCalculatedScores])

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition && !recognitionRef.current) {
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = 'en-US'

        recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
          let finalTranscript = ''
          let interimTranscript = ''
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' '
            } else {
              interimTranscript += transcript
            }
          }
          
          if (finalTranscript) {
            setFormData(prev => {
              const updated = {
                ...prev,
                ideaName: prev.ideaName + (prev.ideaName ? ' ' : '') + finalTranscript.trim()
              }
              if (onFormDataChange) {
                onFormDataChange(updated)
              }
              return updated
            })
          }
        }

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error)
          setIsListening(false)
        }

        recognitionRef.current.onend = () => {
          setIsListening(false)
        }
      }
    }

    return () => {
      if (recognitionRef.current && !isListening) {
        recognitionRef.current.stop()
      }
    }
  }, [onFormDataChange])

  // Close tooltips when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest('[data-tooltip-container]')) {
        setShowTooltip({
          desirability: false,
          viability: false,
          feasibility: false,
        })
      }
    }

    if (showTooltip.desirability || showTooltip.viability || showTooltip.feasibility) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [showTooltip])

  const handleInputChange = (field: keyof DVFInputs, value: string | number | YesNo) => {
    const updatedData = {
      ...formData,
      [field]: value,
    }
    setFormData(updatedData)
    // Notify parent component of form data changes
    if (onFormDataChange) {
      onFormDataChange(updatedData)
    }
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.ideaName.trim()) {
      newErrors.ideaName = 'Idea - Name/Description is required'
    }
    if (!formData.submittedBy.trim()) {
      newErrors.submittedBy = 'Submitted By is required'
    }
    if (!formData.proposedValueStream) {
      newErrors.proposedValueStream = 'Proposed Value Stream is required'
    }
    if (!formData.linkedOKR.trim()) {
      newErrors.linkedOKR = 'Linked OKR is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const toggleTooltip = (type: 'desirability' | 'viability' | 'feasibility') => {
    setShowTooltip(prev => ({
      ...prev,
      [type]: !prev[type],
    }))
  }

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser. Please use Chrome or Edge.')
      return
    }

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  const toggleSupportingDataVoiceInput = (questionId: string) => {
    const currentRef = supportingDataRecognitionRefs.current[questionId]

    if (!currentRef) {
      alert('Speech recognition is not supported in your browser. Please use Chrome or Edge.')
      return
    }

    const isCurrentlyListening = isListeningSupportingData[questionId] || false

    if (isCurrentlyListening) {
      currentRef.stop()
      setIsListeningSupportingData(prev => {
        const updated = { ...prev }
        delete updated[questionId]
        return updated
      })
    } else {
      // Stop all other voice inputs
      Object.keys(supportingDataRecognitionRefs.current).forEach(id => {
        if (id !== questionId && isListeningSupportingData[id]) {
          supportingDataRecognitionRefs.current[id]?.stop()
        }
      })
      setIsListeningSupportingData(prev => {
        const updated: Record<string, boolean> = {}
        Object.keys(prev).forEach(id => {
          if (id !== questionId) {
            updated[id] = false
          }
        })
        updated[questionId] = true
        return updated
      })
      
      currentRef.start()
    }
  }

  const toggleSuccessCriteriaVoiceInput = () => {
    if (!successCriteriaRecognitionRef.current) {
      alert('Speech recognition is not supported in your browser. Please use Chrome or Edge.')
      return
    }

    if (isListeningSuccessCriteria) {
      successCriteriaRecognitionRef.current.stop()
      setIsListeningSuccessCriteria(false)
    } else {
      // Stop all other voice inputs
      if (isListening) {
        recognitionRef.current?.stop()
        setIsListening(false)
      }
      Object.keys(supportingDataRecognitionRefs.current).forEach(id => {
        if (isListeningSupportingData[id]) {
          supportingDataRecognitionRefs.current[id]?.stop()
        }
      })
      setIsListeningSupportingData({})
      
      successCriteriaRecognitionRef.current.start()
      setIsListeningSuccessCriteria(true)
    }
  }

  // Initialize speech recognition for supporting data fields (one per question)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition) {
        // Initialize recognition for all questions
        const allQuestions = [
          ...dvfQuestions.desirability.map(q => ({ ...q, category: 'desirability' as const })),
          ...dvfQuestions.viability.map(q => ({ ...q, category: 'viability' as const })),
          ...dvfQuestions.feasibility.map(q => ({ ...q, category: 'feasibility' as const })),
        ]

        allQuestions.forEach(question => {
          if (!supportingDataRecognitionRefs.current[question.id]) {
            const recognition = new SpeechRecognition()
            recognition.continuous = true
            recognition.interimResults = true
            recognition.lang = 'en-US'

            recognition.onresult = (event: SpeechRecognitionEvent) => {
              let finalTranscript = ''
              for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                  finalTranscript += event.results[i][0].transcript + ' '
                }
              }
              if (finalTranscript) {
                setFormData(prev => {
                  let updated: DVFInputs
                  if (question.category === 'desirability') {
                    updated = {
                      ...prev,
                      desirabilitySupportingData: {
                        ...(prev.desirabilitySupportingData || {}),
                        [question.id]: ((prev.desirabilitySupportingData || {})[question.id] || '') + 
                          (((prev.desirabilitySupportingData || {})[question.id] ? ' ' : '') + finalTranscript.trim())
                      }
                    }
                  } else if (question.category === 'viability') {
                    updated = {
                      ...prev,
                      viabilitySupportingData: {
                        ...(prev.viabilitySupportingData || {}),
                        [question.id]: ((prev.viabilitySupportingData || {})[question.id] || '') + 
                          (((prev.viabilitySupportingData || {})[question.id] ? ' ' : '') + finalTranscript.trim())
                      }
                    }
                  } else {
                    updated = {
                      ...prev,
                      feasibilitySupportingData: {
                        ...(prev.feasibilitySupportingData || {}),
                        [question.id]: ((prev.feasibilitySupportingData || {})[question.id] || '') + 
                          (((prev.feasibilitySupportingData || {})[question.id] ? ' ' : '') + finalTranscript.trim())
                      }
                    }
                  }
                  if (onFormDataChange) {
                    onFormDataChange(updated)
                  }
                  return updated
                })
              }
            }

            recognition.onerror = () => {
              setIsListeningSupportingData(prev => {
                const updated = { ...prev }
                delete updated[question.id]
                return updated
              })
            }

            recognition.onend = () => {
              setIsListeningSupportingData(prev => {
                const updated = { ...prev }
                delete updated[question.id]
                return updated
              })
            }

            supportingDataRecognitionRefs.current[question.id] = recognition
          }
        })
      }
    }

    return () => {
      Object.keys(supportingDataRecognitionRefs.current).forEach(questionId => {
        if (!isListeningSupportingData[questionId] && supportingDataRecognitionRefs.current[questionId]) {
          supportingDataRecognitionRefs.current[questionId]?.stop()
        }
      })
    }
  }, [onFormDataChange, isListeningSupportingData])

  // Initialize speech recognition for measurable success criteria
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition && !successCriteriaRecognitionRef.current) {
        successCriteriaRecognitionRef.current = new SpeechRecognition()
        successCriteriaRecognitionRef.current.continuous = true
        successCriteriaRecognitionRef.current.interimResults = true
        successCriteriaRecognitionRef.current.lang = 'en-US'

        successCriteriaRecognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
          let finalTranscript = ''
          let interimTranscript = ''
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' '
            } else {
              interimTranscript += transcript
            }
          }
          
          if (finalTranscript) {
            setFormData(prev => {
              const updated = {
                ...prev,
                measurableSuccessCriteria: (prev.measurableSuccessCriteria || '') + 
                  ((prev.measurableSuccessCriteria ? ' ' : '') + finalTranscript.trim())
              }
              if (onFormDataChange) {
                onFormDataChange(updated)
              }
              return updated
            })
          }
        }

        successCriteriaRecognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error)
          setIsListeningSuccessCriteria(false)
        }

        successCriteriaRecognitionRef.current.onend = () => {
          setIsListeningSuccessCriteria(false)
        }
      }
    }

    return () => {
      if (successCriteriaRecognitionRef.current && !isListeningSuccessCriteria) {
        successCriteriaRecognitionRef.current.stop()
      }
    }
  }, [onFormDataChange, isListeningSuccessCriteria])

  // Helper function to remove prefix numbers from questions
  const removeQuestionPrefix = (question: string): string => {
    return question.replace(/^\d+\.\s*/, '')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsCalculating(true)

    try {
      // Calculate DVF scores
      const results = calculateDVFScores(formData)
      
      setHasCalculated(true)
      onCalculate(results, formData)
    } catch (error) {
      console.error('Error calculating DVF scores:', error)
      alert('An error occurred while calculating DVF scores. Please try again.')
    } finally {
      setIsCalculating(false)
    }
  }

  const handleGenerateBusinessCase = async () => {
    if (!validateForm()) {
      return
    }

    setIsGeneratingBusinessCase(true)

    try {
      // Calculate DVF scores first
      const results = calculateDVFScores(formData)
      
      // Generate and save business case
      const businessCase = saveBusinessCase(formData, results)
      
      // Show success message
      alert(`Business case generated successfully!\n\nID: ${businessCase.id}\nStatus: ${businessCase.status}\n\nThe business case has been saved and is available for PMO admin review.`)
      
      // Also calculate and show results
      onCalculate(results, formData)
    } catch (error) {
      console.error('Error generating business case:', error)
      alert('An error occurred while generating the business case. Please try again.')
    } finally {
      setIsGeneratingBusinessCase(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-[#D9D9D6] p-6" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Request Information Section */}
        <div className="border-b border-[#D9D9D6] pb-6">
          <h3 className="text-lg font-semibold mb-4 text-[#63666A]" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>Request Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ideaName" className="block text-sm font-medium text-[#63666A] mb-2" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                Idea - Name/Description <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="ideaName"
                  value={formData.ideaName}
                  onChange={(e) => handleInputChange('ideaName', e.target.value)}
                  className={`w-full px-3 py-2 pr-10 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00B194] focus:border-[#00B194] bg-white text-[#63666A] ${
                    errors.ideaName ? 'border-red-500' : 'border-[#D9D9D6]'
                  }`}
                  style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
                  required
                />
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md transition-colors ${
                    isListening 
                      ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                  aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                  title={isListening ? 'Stop voice input' : 'Start voice input'}
                >
                  {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
              </div>
              {isListening && (
                <p className="mt-1 text-xs text-[#00B194]">Listening... Speak your idea</p>
              )}
              {errors.ideaName && (
                <p className="mt-1 text-sm text-red-500">{errors.ideaName}</p>
              )}
            </div>

            <div>
              <label htmlFor="submittedBy" className="block text-sm font-medium text-[#63666A] mb-2" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                Submitted By <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="submittedBy"
                value={formData.submittedBy}
                onChange={(e) => handleInputChange('submittedBy', e.target.value)}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00B194] focus:border-[#00B194] bg-white text-[#63666A] ${
                  errors.submittedBy ? 'border-red-500' : 'border-[#D9D9D6]'
                }`}
                style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
                placeholder="Enter Name/Dept"
                required
              />
              {errors.submittedBy && (
                <p className="mt-1 text-sm text-red-500">{errors.submittedBy}</p>
              )}
            </div>
          </div>
        </div>

        {/* Strategic Alignment Section */}
        <div className="border-b border-[#D9D9D6] pb-6">
          <h3 className="text-lg font-semibold mb-4 text-[#63666A]" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>Strategic Alignment</h3>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="proposedValueStream" className="block text-sm font-medium text-[#63666A] mb-2" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                Proposed Value Stream <span className="text-red-500">*</span>
              </label>
              <select
                id="proposedValueStream"
                value={formData.proposedValueStream}
                onChange={(e) => handleInputChange('proposedValueStream', e.target.value)}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00B194] focus:border-[#00B194] bg-white text-[#63666A] ${
                  errors.proposedValueStream ? 'border-red-500' : 'border-[#D9D9D6]'
                }`}
                style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
                required
              >
                <option value="">Select from list</option>
                {valueStreamsData.map((stream) => (
                  <option key={stream} value={stream}>
                    {stream}
                  </option>
                ))}
              </select>
              {errors.proposedValueStream && (
                <p className="mt-1 text-sm text-red-500">{errors.proposedValueStream}</p>
              )}
            </div>

            <div>
              <label htmlFor="linkedOKR" className="block text-sm font-medium text-[#63666A] mb-2" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                Linked OKR <span className="text-red-500">*</span>
              </label>
              <select
                id="linkedOKR"
                value={formData.linkedOKR}
                onChange={(e) => handleInputChange('linkedOKR', e.target.value)}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00B194] focus:border-[#00B194] bg-white text-[#63666A] ${
                  errors.linkedOKR ? 'border-red-500' : 'border-[#D9D9D6]'
                }`}
                style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
                required
              >
                <option value="">Select from list</option>
                {keyResultsData.map((kr) => (
                  <option key={kr} value={kr}>
                    {kr}
                  </option>
                ))}
              </select>
              {errors.linkedOKR && (
                <p className="mt-1 text-sm text-red-500">{errors.linkedOKR}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="mapsToStrategicTheme" className="block text-sm font-medium text-[#63666A] mb-2" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                  Does this map to a current Strategic Theme?
                </label>
                <select
                  id="mapsToStrategicTheme"
                  value={formData.mapsToStrategicTheme}
                  onChange={(e) => handleInputChange('mapsToStrategicTheme', e.target.value as YesNo)}
                  className="w-full px-3 py-2 border border-[#D9D9D6] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00B194] focus:border-[#00B194] bg-white text-[#63666A]"
                  style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div>
                <label htmlFor="impactsKeyResult" className="block text-sm font-medium text-[#63666A] mb-2" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                  Does this impact a verified Key Result?
                </label>
                <select
                  id="impactsKeyResult"
                  value={formData.impactsKeyResult}
                  onChange={(e) => handleInputChange('impactsKeyResult', e.target.value as YesNo)}
                  className="w-full px-3 py-2 border border-[#D9D9D6] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00B194] focus:border-[#00B194] bg-white text-[#63666A]"
                  style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* DVF Scoring Section */}
        <div className="border-b border-[#D9D9D6] pb-6">
          <h3 className="text-lg font-semibold mb-4 text-[#63666A]" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>DVF Scoring</h3>
          
          <div className="space-y-6">
            {/* Desirability Section */}
            <div className="bg-[#E6F9F5] p-4 rounded-md relative border border-[#B3F0E6]" data-tooltip-container>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-1 bg-[#00B194]"></div>
                <span className="font-semibold text-lg text-[#007161]" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>DESIRABILITY</span>
                  <button
                    type="button"
                    onClick={() => toggleTooltip('desirability')}
                    className="text-[#00B194] hover:text-[#007161] focus:outline-none"
                    aria-label="Desirability information"
                  >
                    <Info size={16} />
                  </button>
                  {showTooltip.desirability && (
                    <div className="absolute left-4 top-12 z-10 bg-white border border-[#D9D9D6] rounded-md shadow-lg p-3 text-sm max-w-xs" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                      <p className="font-semibold text-[#63666A] mb-1">Desirability</p>
                      <p className="text-[#97999B]">Customer & Market : Sales, Service, & Marketing.</p>
                      <button
                        type="button"
                        onClick={() => toggleTooltip('desirability')}
                        className="mt-2 text-[#00B194] hover:text-[#007161] text-xs"
                      >
                        Close
                      </button>
                  </div>
                )}
              </div>
              
              {dvfQuestions.desirability.map((question, index) => (
                <div key={question.id} className={index > 0 ? 'mt-4 pt-4 border-t border-[#B3F0E6]' : ''}>
                  <label className="block text-sm font-medium text-[#63666A] mb-2" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                    <span className="block text-xs text-[#97999B]">
                      {removeQuestionPrefix(question.question)} (Weight: {question.weight})
                    </span>
                  </label>
                  <select
                    value={formData.desirabilityScores[question.id] || 3}
                    onChange={(e) => {
                      const updated = {
                        ...formData,
                        desirabilityScores: {
                          ...formData.desirabilityScores,
                          [question.id]: parseInt(e.target.value) as ScoreValue
                        }
                      }
                      setFormData(updated)
                      if (onFormDataChange) {
                        onFormDataChange(updated)
                      }
                    }}
                    className="w-full px-3 py-2 border border-[#D9D9D6] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00B194] focus:border-[#00B194] bg-white text-[#63666A]"
                    style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
                  >
                    {question.scoreOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.value} - {option.label}
                      </option>
                    ))}
                  </select>
                  
                  {/* Supporting Data */}
                  <div className="mt-3">
                    <label htmlFor={`desirability-${question.id}-supporting`} className="block text-sm font-medium text-[#63666A] mb-2" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                      Supporting Data
                    </label>
                    <div className="relative">
                      <textarea
                        id={`desirability-${question.id}-supporting`}
                        value={(formData.desirabilitySupportingData || {})[question.id] || ''}
                        onChange={(e) => {
                          const updated = {
                            ...formData,
                            desirabilitySupportingData: {
                              ...(formData.desirabilitySupportingData || {}),
                              [question.id]: e.target.value
                            }
                          }
                          setFormData(updated)
                          if (onFormDataChange) {
                            onFormDataChange(updated)
                          }
                        }}
                        rows={3}
                        className="w-full px-3 py-2 pr-10 border border-[#D9D9D6] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00B194] focus:border-[#00B194] resize-none bg-white text-[#63666A]"
                        placeholder="Add supporting information for your selection..."
                        style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
                      />
                      <button
                        type="button"
                        onClick={() => toggleSupportingDataVoiceInput(question.id)}
                        className={`absolute right-2 top-2 p-1.5 rounded-md transition-colors ${
                          isListeningSupportingData[question.id]
                            ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                            : 'text-gray-500 hover:bg-gray-100'
                        }`}
                        aria-label={isListeningSupportingData[question.id] ? 'Stop voice input' : 'Start voice input'}
                        title={isListeningSupportingData[question.id] ? 'Stop voice input' : 'Start voice input'}
                      >
                        {isListeningSupportingData[question.id] ? <MicOff size={18} /> : <Mic size={18} />}
                      </button>
                    </div>
                    {isListeningSupportingData[question.id] && (
                      <p className="mt-1 text-xs text-[#00B194]">Listening... Speak your supporting data</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Viability Section */}
            <div className="bg-[#E6F9F5] p-4 rounded-md relative border border-[#B3F0E6]" data-tooltip-container>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-1 bg-[#00B194]"></div>
                <span className="font-semibold text-lg text-[#007161]" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>VIABILITY</span>
                  <button
                    type="button"
                    onClick={() => toggleTooltip('viability')}
                    className="text-[#00B194] hover:text-[#007161] focus:outline-none"
                    aria-label="Viability information"
                  >
                    <Info size={16} />
                  </button>
                  {showTooltip.viability && (
                    <div className="absolute left-4 top-12 z-10 bg-white border border-[#D9D9D6] rounded-md shadow-lg p-3 text-sm max-w-xs" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                      <p className="font-semibold text-[#63666A] mb-1">Viability</p>
                      <p className="text-[#97999B]">Business & Strategy : Finance, Strategy, & Operations.</p>
                      <button
                        type="button"
                        onClick={() => toggleTooltip('viability')}
                        className="mt-2 text-[#00B194] hover:text-[#007161] text-xs"
                      >
                        Close
                      </button>
                    </div>
                  )}
              </div>
              
              {dvfQuestions.viability.map((question, index) => (
                <div key={question.id} className={index > 0 ? 'mt-4 pt-4 border-t border-[#B3F0E6]' : ''}>
                  <label className="block text-sm font-medium text-[#63666A] mb-2" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                    <span className="block text-xs text-[#97999B]">
                      {removeQuestionPrefix(question.question)} (Weight: {question.weight})
                    </span>
                  </label>
                  <select
                    value={formData.viabilityScores[question.id] || 3}
                    onChange={(e) => {
                      const updated = {
                        ...formData,
                        viabilityScores: {
                          ...formData.viabilityScores,
                          [question.id]: parseInt(e.target.value) as ScoreValue
                        }
                      }
                      setFormData(updated)
                      if (onFormDataChange) {
                        onFormDataChange(updated)
                      }
                    }}
                    className="w-full px-3 py-2 border border-[#D9D9D6] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00B194] focus:border-[#00B194] bg-white text-[#63666A]"
                    style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
                  >
                    {question.scoreOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.value} - {option.label}
                      </option>
                    ))}
                  </select>
                  
                  {/* Supporting Data */}
                  <div className="mt-3">
                    <label htmlFor={`viability-${question.id}-supporting`} className="block text-sm font-medium text-gray-700 mb-2">
                      Supporting Data
                    </label>
                    <div className="relative">
                      <textarea
                        id={`viability-${question.id}-supporting`}
                        value={(formData.viabilitySupportingData || {})[question.id] || ''}
                        onChange={(e) => {
                          const updated = {
                            ...formData,
                            viabilitySupportingData: {
                              ...(formData.viabilitySupportingData || {}),
                              [question.id]: e.target.value
                            }
                          }
                          setFormData(updated)
                          if (onFormDataChange) {
                            onFormDataChange(updated)
                          }
                        }}
                        rows={3}
                        className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 resize-none"
                        placeholder="Add supporting information for your selection..."
                      />
                      <button
                        type="button"
                        onClick={() => toggleSupportingDataVoiceInput(question.id)}
                        className={`absolute right-2 top-2 p-1.5 rounded-md transition-colors ${
                          isListeningSupportingData[question.id]
                            ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                            : 'text-gray-500 hover:bg-gray-100'
                        }`}
                        aria-label={isListeningSupportingData[question.id] ? 'Stop voice input' : 'Start voice input'}
                        title={isListeningSupportingData[question.id] ? 'Stop voice input' : 'Start voice input'}
                      >
                        {isListeningSupportingData[question.id] ? <MicOff size={18} /> : <Mic size={18} />}
                      </button>
                    </div>
                    {isListeningSupportingData[question.id] && (
                      <p className="mt-1 text-xs text-[#00B194]">Listening... Speak your supporting data</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Feasibility Section */}
            <div className="bg-[#E6F9F5] p-4 rounded-md relative border border-[#B3F0E6]" data-tooltip-container>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-1 bg-[#00B194]"></div>
                <span className="font-semibold text-lg text-[#007161]" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>FEASIBILITY</span>
                  <button
                    type="button"
                    onClick={() => toggleTooltip('feasibility')}
                    className="text-[#00B194] hover:text-[#007161] focus:outline-none"
                    aria-label="Feasibility information"
                  >
                    <Info size={16} />
                  </button>
                  {showTooltip.feasibility && (
                    <div className="absolute left-4 top-12 z-10 bg-white border border-[#D9D9D6] rounded-md shadow-lg p-3 text-sm max-w-xs" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                      <p className="font-semibold text-[#63666A] mb-1">Feasibility</p>
                      <p className="text-[#97999B]">Technology & Execution : Engineering, IT, & Product.</p>
                      <button
                        type="button"
                        onClick={() => toggleTooltip('feasibility')}
                        className="mt-2 text-[#00B194] hover:text-[#007161] text-xs"
                      >
                        Close
                      </button>
                    </div>
                  )}
              </div>
              
              {dvfQuestions.feasibility.map((question, index) => (
                <div key={question.id} className={index > 0 ? 'mt-4 pt-4 border-t border-[#B3F0E6]' : ''}>
                  <label className="block text-sm font-medium text-[#63666A] mb-2" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                    <span className="block text-xs text-[#97999B]">
                      {removeQuestionPrefix(question.question)} (Weight: {question.weight})
                    </span>
                  </label>
                  <select
                    value={formData.feasibilityScores[question.id] || 3}
                    onChange={(e) => {
                      const updated = {
                        ...formData,
                        feasibilityScores: {
                          ...formData.feasibilityScores,
                          [question.id]: parseInt(e.target.value) as ScoreValue
                        }
                      }
                      setFormData(updated)
                      if (onFormDataChange) {
                        onFormDataChange(updated)
                      }
                    }}
                    className="w-full px-3 py-2 border border-[#D9D9D6] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00B194] focus:border-[#00B194] bg-white text-[#63666A]"
                    style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
                  >
                    {question.scoreOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.value} - {option.label}
                      </option>
                    ))}
                  </select>
                  
                  {/* Supporting Data */}
                  <div className="mt-3">
                    <label htmlFor={`feasibility-${question.id}-supporting`} className="block text-sm font-medium text-gray-700 mb-2">
                      Supporting Data
                    </label>
                    <div className="relative">
                      <textarea
                        id={`feasibility-${question.id}-supporting`}
                        value={(formData.feasibilitySupportingData || {})[question.id] || ''}
                        onChange={(e) => {
                          const updated = {
                            ...formData,
                            feasibilitySupportingData: {
                              ...(formData.feasibilitySupportingData || {}),
                              [question.id]: e.target.value
                            }
                          }
                          setFormData(updated)
                          if (onFormDataChange) {
                            onFormDataChange(updated)
                          }
                        }}
                        rows={3}
                        className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 resize-none"
                        placeholder="Add supporting information for your selection..."
                      />
                      <button
                        type="button"
                        onClick={() => toggleSupportingDataVoiceInput(question.id)}
                        className={`absolute right-2 top-2 p-1.5 rounded-md transition-colors ${
                          isListeningSupportingData[question.id]
                            ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                            : 'text-gray-500 hover:bg-gray-100'
                        }`}
                        aria-label={isListeningSupportingData[question.id] ? 'Stop voice input' : 'Start voice input'}
                        title={isListeningSupportingData[question.id] ? 'Stop voice input' : 'Start voice input'}
                      >
                        {isListeningSupportingData[question.id] ? <MicOff size={18} /> : <Mic size={18} />}
                      </button>
                    </div>
                    {isListeningSupportingData[question.id] && (
                      <p className="mt-1 text-xs text-[#00B194]">Listening... Speak your supporting data</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Measurable Success Criteria Section */}
            <div className="mt-6 pt-6 border-t border-[#D9D9D6]">
              <label htmlFor="measurableSuccessCriteria" className="block text-sm font-medium text-[#63666A] mb-2" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
                Measurable Success Criteria
              </label>
              <div className="relative">
                <textarea
                  id="measurableSuccessCriteria"
                  value={formData.measurableSuccessCriteria || ''}
                  onChange={(e) => handleInputChange('measurableSuccessCriteria', e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 pr-10 border border-[#D9D9D6] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00B194] focus:border-[#00B194] resize-none bg-white text-[#63666A]"
                  placeholder="Enter measurable success criteria for this idea..."
                  style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
                />
                <button
                  type="button"
                  onClick={toggleSuccessCriteriaVoiceInput}
                  className={`absolute right-2 top-2 p-1.5 rounded-md transition-colors ${
                    isListeningSuccessCriteria
                      ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                  aria-label={isListeningSuccessCriteria ? 'Stop voice input' : 'Start voice input'}
                  title={isListeningSuccessCriteria ? 'Stop voice input' : 'Start voice input'}
                >
                  {isListeningSuccessCriteria ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
              </div>
              {isListeningSuccessCriteria && (
                <p className="mt-1 text-xs text-[#00B194]">Listening... Speak your measurable success criteria</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <Button 
            type="button"
            onClick={handleGenerateBusinessCase}
            disabled={!hasCalculated || isGeneratingBusinessCase || isCalculating}
            className="bg-[#63666A] hover:bg-[#97999B] text-white font-semibold px-6 py-2 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
          >
            {isGeneratingBusinessCase ? 'Generating...' : 'Generate Business Case'}
          </Button>
          <Button 
            type="submit" 
            disabled={isCalculating || isGeneratingBusinessCase}
            className="bg-[#00B194] hover:bg-[#007161] text-white font-semibold px-6 py-2 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
          >
            {isCalculating ? 'Calculating...' : 'Calculate DVF Scores'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default DVFCalculatorForm
