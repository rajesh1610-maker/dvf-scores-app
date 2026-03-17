import { useNavigate } from 'react-router-dom'
import { HOME_ROUTE, PMO_ADMIN_ROUTE } from '@/global/constants.ts'

export const MenuBar = () => {
  const navigate = useNavigate()

  const handleNavigateToHome = () => navigate(HOME_ROUTE)
  const handleNavigateToAdmin = () => navigate(PMO_ADMIN_ROUTE)

  return (
    <div className="w-full border-b border-[#D9D9D6] bg-white shadow-sm">
      <div className="flex items-center h-16 px-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-1 bg-[#00B194]"></div>
          <div
            className="text-[#63666A] text-2xl font-semibold cursor-pointer hover:text-[#00B194] transition-colors duration-200"
            onClick={handleNavigateToHome}
            style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
          >
            DVF Evaluator
          </div>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <button
            onClick={handleNavigateToAdmin}
            className="text-sm text-[#63666A] hover:text-[#00B194] transition-colors duration-200 font-medium"
            style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
          >
            PMO Admin
          </button>
          <div className="text-sm text-[#97999B]" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
            Idea Evaluation Framework
          </div>
        </div>
      </div>
    </div>
  )
}

