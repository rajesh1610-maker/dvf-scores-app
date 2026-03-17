import { useNavigate } from 'react-router-dom'
import { HOME_ROUTE } from '@/global/constants.ts'

const WelcomePage = () => {
  const navigate = useNavigate()
  // Placeholder username - replace with actual user data later
  const username = 'User'

  const handleInputIdea = () => {
    navigate(HOME_ROUTE)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F5F5]" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="text-center bg-white rounded-lg shadow-sm border border-[#D9D9D6] p-8">
          <div className="mb-6">
            <div className="h-2 w-24 bg-[#00B194] mx-auto mb-4"></div>
            <h1 className="text-4xl font-bold text-[#63666A] mb-4" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>
              Welcome, {username}!
            </h1>
            <p className="text-[#97999B] text-lg">DVF Evaluator System</p>
          </div>
          
          <div className="space-y-6 mt-8">
            <button
              onClick={handleInputIdea}
              className="w-full bg-[#00B194] hover:bg-[#007161] text-white font-semibold py-3 px-6 rounded-md transition-colors duration-200 text-lg"
              style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}
            >
              Input Your Idea
            </button>
            <p className="text-sm text-[#97999B]">
              Evaluate your ideas using Desirability, Viability, and Feasibility criteria
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WelcomePage

