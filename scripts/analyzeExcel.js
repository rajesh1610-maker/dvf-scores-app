import XLSX from 'xlsx'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const excelFilePath = path.join(__dirname, '../docs/DVF_Excel.xlsx')

try {
  console.log('Reading Excel file:', excelFilePath)
  const workbook = XLSX.readFile(excelFilePath)
  
  console.log('\n=== SHEET NAMES ===')
  console.log(workbook.SheetNames)
  
  workbook.SheetNames.forEach((sheetName, index) => {
    console.log(`\n=== SHEET ${index + 1}: ${sheetName} ===`)
    const worksheet = workbook.Sheets[sheetName]
    const data = XLSX.utils.sheet_to_json(worksheet, { defval: '', raw: false })
    
    console.log(`Total rows: ${data.length}`)
    
    if (data.length > 0) {
      console.log('\nColumn names:')
      console.log(Object.keys(data[0]))
      
      console.log('\n=== ALL ROWS ===')
      data.forEach((row, idx) => {
        console.log(`\nRow ${idx + 1}:`)
        console.log(`  Field: ${row.Field || '(empty)'}`)
        console.log(`  Input: ${row.Input || '(empty)'}`)
        if (row.__EMPTY) console.log(`  Empty1: ${row.__EMPTY}`)
        if (row.__EMPTY_1) console.log(`  Empty2: ${row.__EMPTY_1}`)
        if (row.__EMPTY_2) console.log(`  Empty3: ${row.__EMPTY_2}`)
      })
      
      // Look specifically for DVF questions
      console.log('\n=== DVF QUESTIONS ===')
      data.forEach((row, idx) => {
        const input = row.Input || ''
        // Check if Input contains a numbered question (e.g., "1.", "2.", etc.)
        if (input.match(/^\d+\./)) {
          console.log(`Row ${idx + 1}: ${input}`)
        }
      })
    }
  })
} catch (error) {
  console.error('Error reading Excel file:', error.message)
  process.exit(1)
}
