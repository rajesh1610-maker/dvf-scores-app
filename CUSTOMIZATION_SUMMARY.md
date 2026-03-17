# DVF Scores Calculator - Customization Summary

## ✅ Completed Customizations

### 1. Dropdown Data Files Created
- **Value Streams**: `src/data/valueStreams.json` (8 placeholder values)
- **Strategic Themes**: `src/data/strategicThemes.json` (8 placeholder values)
- **Key Results**: `src/data/keyResults.json` (10 placeholder values)

### 2. DVF Questions Configuration
- **Desirability**: Question #1 with weight 1.5
- **Viability**: Question #4 with weight 1.2
- **Feasibility**: Question #7 with weight 1.0
- All questions stored in `src/data/dvfQuestions.json` with score options (1-5)

### 3. Form Fields Implemented
- ✅ Idea Name (text input)
- ✅ Submitted By (text input)
- ✅ Proposed Value Stream (dropdown)
- ✅ Linked OKR (text input)
- ✅ Maps to Strategic Theme (Yes/No dropdown)
- ✅ Impacts Key Result (Yes/No dropdown)
- ✅ Desirability Score (1-5 dropdown)
- ✅ Viability Score (1-5 dropdown)
- ✅ Feasibility Score (1-5 dropdown)

### 4. Calculation Logic
- **Weighted Scores**:
  - Desirability Weighted = Score × 1.5
  - Viability Weighted = Score × 1.2
  - Feasibility Weighted = Score × 1.0
- **Category Totals**:
  - D+V Score = Desirability Weighted + Viability Weighted
  - Feasibility Score Only = Feasibility Weighted
- **Final Metric**:
  - Total Priority Index (PI) = D+V Score + Feasibility Score

### 5. Gate Status Logic
- **PROCEED**: Both Strategic Theme = Yes AND Key Result = Yes
- **HOLD**: Both Strategic Theme = No AND Key Result = No
- **REVIEW**: All other combinations

### 6. Final Decision Thresholds
- **≥ 40**: APPROVED: Launch Product/Feature
- **≥ 30**: CONDITIONAL: Proceed with modifications
- **≥ 20**: REVIEW: Needs further evaluation
- **< 20**: REJECTED: Does not meet criteria

### 7. Results Display
- Input summary
- Gate status with color coding
- DVF breakdown (Desirability, Viability, Feasibility) with scores, weights, and weighted values
- Calculated metrics (D+V Score, Feasibility Score)
- Total Priority Index with color coding
- Final decision with color coding

## 📝 Files to Update Later

### Dropdown Values (Placeholder files ready for your data)
1. `src/data/valueStreams.json` - Update with your actual Value Streams
2. `src/data/strategicThemes.json` - Update with your actual Strategic Themes
3. `src/data/keyResults.json` - Update with your actual Key Results

### Configuration Files
- `src/data/dvfQuestions.json` - Contains questions and weights (already configured)

## 🧪 Testing

To test the application:
1. Run `npm run dev`
2. Fill out the form with sample data
3. Verify calculations match your Excel formulas
4. Check that dropdown values display correctly

## 📊 Example Calculation

Using the Excel example values:
- Desirability: Score 3 × Weight 1.5 = 4.5
- Viability: Score 3 × Weight 1.2 = 3.6
- Feasibility: Score 4 × Weight 1.0 = 4.0
- D+V Score = 4.5 + 3.6 = 8.1
- Total PI = 8.1 + 4.0 = 12.1

**Note**: If your Excel shows different values (e.g., D+V = 26.4), please clarify the calculation formula so we can adjust it.

## 🚀 Next Steps

1. Update dropdown placeholder values with your actual data
2. Test the calculation with real examples
3. Adjust thresholds if needed
4. Customize styling/branding if required

