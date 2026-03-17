# DVF Scores Calculator - Quick Start Guide

## 🚀 Getting Started

1. **Install dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Open browser**: Navigate to `http://localhost:3006`

## 📋 Using the Application

### Step 1: Fill Basic Information
- Enter **Idea Name**
- Enter **Submitted By** (Name/Dept)

### Step 2: Strategic Alignment
- Select **Proposed Value Stream** from dropdown
- Enter **Linked OKR** ID
- Answer **Strategic Criteria** questions (Yes/No):
  - Does this map to a current Strategic Theme?
  - Does this impact a verified Key Result?

### Step 3: DVF Scoring
Select scores (1-5) for each category:
- **Desirability**: How acute is the customer pain/problem? (Weight: 1.5)
- **Viability**: What is the revenue potential or cost saving? (Weight: 1.2)
- **Feasibility**: Do we have the technical capability today? (Weight: 1.0)

### Step 4: View Results
Click "Calculate DVF Scores" to see:
- Gate Status
- DVF Breakdown
- Calculated Metrics
- Total Priority Index
- Final Decision

## 📝 Updating Dropdown Values

To update the placeholder dropdown values:

1. **Value Streams**: Edit `src/data/valueStreams.json`
2. **Strategic Themes**: Edit `src/data/strategicThemes.json`
3. **Key Results**: Edit `src/data/keyResults.json`

Example format:
```json
[
  "Your Value Stream 1",
  "Your Value Stream 2",
  ...
]
```

## 🔧 Calculation Formula

- **Desirability Weighted** = Score × 1.5
- **Viability Weighted** = Score × 1.2
- **Feasibility Weighted** = Score × 1.0
- **D+V Score** = Desirability Weighted + Viability Weighted
- **Total PI** = D+V Score + Feasibility Weighted

## 🎯 Decision Thresholds

- **≥ 40**: APPROVED: Launch Product/Feature
- **≥ 30**: CONDITIONAL: Proceed with modifications
- **≥ 20**: REVIEW: Needs further evaluation
- **< 20**: REJECTED: Does not meet criteria

## 🚨 Gate Status Rules

- **PROCEED**: Strategic Theme = Yes AND Key Result = Yes
- **HOLD**: Strategic Theme = No AND Key Result = No
- **REVIEW**: All other combinations

## 📚 Additional Documentation

- `README.md` - Full project documentation
- `CUSTOMIZATION_SUMMARY.md` - Details of all customizations
- `docs/README.md` - Requirements file placement guide

