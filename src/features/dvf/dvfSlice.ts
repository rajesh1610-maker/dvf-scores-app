import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { DVFInputs, DVFResults } from '@/types/dvf'

interface DVFState {
  inputs: DVFInputs | null
  results: DVFResults | null
  history: Array<{
    inputs: DVFInputs
    results: DVFResults
    timestamp: string
  }>
}

const initialState: DVFState = {
  inputs: null,
  results: null,
  history: [],
}

const dvfSlice = createSlice({
  name: 'dvf',
  initialState,
  reducers: {
    setInputs: (state, action: PayloadAction<DVFInputs>) => {
      state.inputs = action.payload
    },
    setResults: (state, action: PayloadAction<DVFResults>) => {
      state.results = action.payload
      if (state.inputs) {
        state.history.push({
          inputs: state.inputs,
          results: action.payload,
          timestamp: new Date().toISOString(),
        })
      }
    },
    clearResults: (state) => {
      state.inputs = null
      state.results = null
    },
  },
})

export const { setInputs, setResults, clearResults } = dvfSlice.actions
export default dvfSlice.reducer

