const KEY = 'wellbeing_entries_v1'
const listeners = []

// Event system for reactive updates
export function subscribe(callback) {
  listeners.push(callback)
  return () => {
    const idx = listeners.indexOf(callback)
    if (idx > -1) listeners.splice(idx, 1)
  }
}

function notifyListeners() {
  listeners.forEach(cb => cb())
}

export function getEntries(){
  try{
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  }catch(e){
    console.error('Error reading entries:', e)
    return []
  }
}

function persist(entries){
  try {
    localStorage.setItem(KEY, JSON.stringify(entries))
    notifyListeners()
  } catch (e) {
    console.error('Error saving entries:', e)
    throw new Error('Could not save entries')
  }
}

export function createEntry(entry){
  if (!entry.date || !entry.mood) {
    throw new Error('Date and mood are required')
  }
  const entries = getEntries()
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2,6)
  const record = {
    ...entry,
    id,
    createdAt: new Date().toISOString()
  }
  entries.unshift(record)
  persist(entries)
  return record
}

export function updateEntry(id, patch){
  const entries = getEntries()
  const idx = entries.findIndex(e => e.id === id)
  if(idx === -1) {
    throw new Error('Entry not found')
  }
  entries[idx] = {...entries[idx], ...patch, updatedAt: new Date().toISOString()}
  persist(entries)
  return entries[idx]
}

export function deleteEntry(id){
  let entries = getEntries()
  const filtered = entries.filter(e => e.id !== id)
  if (filtered.length === entries.length) {
    throw new Error('Entry not found')
  }
  entries = filtered
  persist(entries)
}
