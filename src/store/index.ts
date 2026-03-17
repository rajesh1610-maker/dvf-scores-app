import { configureStore } from '@reduxjs/toolkit'
import dvfReducer from '@/features/dvf/dvfSlice'

export const store = configureStore({
  reducer: {
    dvf: dvfReducer
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

