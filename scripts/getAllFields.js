import XLSX from 'xlsx'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const excelFilePath = path.join(__dirname, '../docs/DVF_Excel.xlsx')

try {
  const workbook = XLSX.readFile(excelFilePath)
  const worksheet = workbook.Sheets[workbook.SheetNames[0]]
  
  // Get raw data to see all cells
  const range = XLSX.utils.decode_range(worksheet['!ref'])
  const allData = []
  
  for (let R = range.s.r; R <= range.e.r; R++) {
    const row = []
    for (let C = range.s.c; C <= range.e.c; C++) {
      const cellAddress = XLSX.utils.encode_cell({ r: R, c: C })
      const cell = worksheet[cellAddress]
      row.push(cell ? cell.v : '')
    }
    allData.push(row)
  }
  
  // Find the header row (look for "Field" and "Input")
  let headerRow = -1
  for (let i = 0; i < allData.length; i++) {
    if (allData[i][0] === 'Field' && allData[i][1] === 'Input') {
      headerRow = i
      break
    }
  }
  
  if (headerRow === -1) {
    console.log('Header row not found, showing all data:')
    allData.forEach((row, idx) => {
      console.log(`Row ${idx + 1}:`, row)
    })
  } else {
    console.log(`Header found at row ${headerRow + 1}`)
    console.log('\n=== STRUCTURED DATA ===')
    
    const fields = []
    for (let i = headerRow + 1; i < allData.length; i++) {
      const field = allData[i][0]
      const input = allData[i][1]
      const col3 = allData[i][2]
      const col4 = allData[i][3]
      const col5 = allData[i][4]
      
      if (field && field.trim()) {
        fields.push({
          field: field.trim(),
          input: input || '',
          col3: col3 || '',
          col4: col4 || '',
          col5: col5 || ''
        })
      }
    }
    
    console.log(JSON.stringify(fields, null, 2))
    
    // Save to JSON file for easier review
    fs.writeFileSync(
      path.join(__dirname, '../docs/excel_structure.json'),
      JSON.stringify(fields, null, 2)
    )
    console.log('\nSaved to docs/excel_structure.json')
  }
} catch (error) {
  console.error('Error:', error.message)
  process.exit(1)
}

