import { createBrowserRouter } from 'react-router-dom'
import ErrorPage from '@/pages/ErrorPage'
import DVFCalculator from '@/pages/DVFCalculator'
import PMOAdmin from '@/pages/PMOAdmin'
import { Layout } from '@/layouts/Layout'
import { HOME_ROUTE, CALCULATOR_ROUTE, PMO_ADMIN_ROUTE } from '@/global/constants.ts'

export const router = createBrowserRouter([
  {
    path: '/',
    errorElement: <ErrorPage />,
    children: [
      {
        element: <Layout />,
        children: [
          {
            index: true,
            element: <DVFCalculator />,
          },
          {
            path: HOME_ROUTE,
            element: <DVFCalculator />,
          },
          {
            path: CALCULATOR_ROUTE,
            element: <DVFCalculator />,
          },
          {
            path: PMO_ADMIN_ROUTE,
            element: <PMOAdmin />,
          },
        ],
      },
    ],
  },
])

export default router

