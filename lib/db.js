import { readFileSync, writeFileSync } from 'fs'
import path from 'path'

const DATA_DIR = path.join(process.cwd(), 'data')

function readJSON(filename) {
  const file = path.join(DATA_DIR, filename)
  return JSON.parse(readFileSync(file, 'utf-8'))
}

function writeJSON(filename, data) {
  const file = path.join(DATA_DIR, filename)
  writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8')
}

export const db = {
  containers: {
    getAll: () => readJSON('containers.json'),
    save: (data) => writeJSON('containers.json', data),
  },
  inspections: {
    getAll: () => readJSON('inspections.json'),
    save: (data) => writeJSON('inspections.json', data),
  },
  inquiries: {
    getAll: () => readJSON('inquiries.json'),
    save: (data) => writeJSON('inquiries.json', data),
  },
  users: {
    getAll: () => readJSON('users.json'),
    save: (data) => writeJSON('users.json', data),
  },
}
