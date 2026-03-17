# DVF Scores Calculator

A React-based application for calculating Decision, Value, and Fit (DVF) scores. This application is designed for stakeholders from different departments including Sales, Service, and Finance.

## Overview

The DVF Scores Calculator allows end users to:
- Select values based on evaluation criteria
- Calculate Decision, Value, and Fit scores
- View detailed results and recommendations
- Access department-specific evaluation criteria

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd prototypes/dvf-scores-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3006`

## Project Structure

```
dvf-scores-app/
├── docs/                    # Requirements documentation
│   ├── README.md           # Instructions for placing requirements files
│   └── [Your Excel and MD files go here]
├── src/
│   ├── components/         # React components
│   │   ├── DVFCalculatorForm.tsx
│   │   ├── DVFResults.tsx
│   │   └── ui/            # UI component library
│   ├── features/          # Redux slices
│   │   └── dvf/
│   ├── layouts/           # Layout components
│   ├── pages/             # Page components
│   ├── router/            # React Router configuration
│   ├── store/             # Redux store configuration
│   ├── types/             # TypeScript type definitions
│   └── utils/             # Utility functions
└── public/                # Static assets
```

## Requirements Files

**Important**: Please place your requirements files in the `docs/` folder:

1. **Excel File**: Contains evaluation criteria, scoring formulas, and weights
2. **Markdown File**: Contains high-level requirements and user guidelines

See `docs/README.md` for more details.

## Features

- ✅ Department selection (Sales, Service, Finance)
- ✅ Dynamic form generation (to be customized based on requirements)
- ✅ DVF score calculation
- ✅ Results visualization
- ✅ Score breakdown and recommendations
- ✅ Responsive design

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

### Technology Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Redux Toolkit** - State management
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **Radix UI** - UI primitives

## Customization

The application is structured to be easily customized based on your requirements:

1. **Form Fields**: Update `src/components/DVFCalculatorForm.tsx` based on your Excel criteria
2. **Calculation Logic**: Update `src/utils/dvfCalculator.ts` with your formulas
3. **Types**: Update `src/types/dvf.ts` to match your data structure
4. **Styling**: Customize colors and themes in `src/index.css`

## Next Steps

1. Place your Excel file and markdown requirements in the `docs/` folder
2. Review the evaluation criteria and calculation formulas
3. Update the form fields and calculation logic accordingly
4. Test with sample data from different departments
5. Deploy to your hosting environment

## Contributing

This project follows similar patterns to the `data360-app` project for consistency.

## License

© 2025 DVF Scores Calculator. All rights reserved.

