import * as storage from './storage.js'
import { renderList, showNotification } from './ui.js'

const els = {
  form: document.getElementById('entryForm'),
  date: document.getElementById('date'),
  mood: document.getElementById('mood'),
  activity: document.getElementById('activity'),
  note: document.getElementById('note'),
  entryId: document.getElementById('entryId'),
  saveBtn: document.getElementById('saveBtn'),
  clearBtn: document.getElementById('clearBtn')
}

// Set today's date as default
function setDefaultDate() {
  const today = new Date().toISOString().split('T')[0]
  els.date.value = today
}

function resetForm(){
  els.entryId.value = ''
  els.form.reset()
  setDefaultDate()
  updateClearButtonVisibility()
}

function updateClearButtonVisibility() {
  const isEditing = els.entryId.value !== ''
  els.clearBtn.style.display = isEditing ? 'inline-block' : 'none'
  els.saveBtn.textContent = isEditing ? 'Update' : 'Save'
}

function populateForm(entry){
  els.entryId.value = entry.id
  els.date.value = entry.date || ''
  els.mood.value = entry.mood || ''
  els.activity.value = entry.activity || ''
  els.note.value = entry.note || ''
  updateClearButtonVisibility()
}

function validateForm() {
  const errors = []
  
  if (!els.date.value) {
    errors.push('Date is required')
  }
  
  if (!els.mood.value) {
    errors.push('Mood is required')
  }
  
  if (els.date.value && new Date(els.date.value) > new Date()) {
    errors.push('Date cannot be in the future')
  }
  
  return errors
}

els.form.addEventListener('submit', (ev) => {
  ev.preventDefault()
  
  const errors = validateForm()
  if (errors.length > 0) {
    showNotification(errors[0], 'error')
    return
  }
  
  const payload = {
    date: els.date.value,
    mood: els.mood.value,
    activity: els.activity.value.trim(),
    note: els.note.value.trim()
  }

  try {
    if (els.entryId.value) {
      storage.updateEntry(els.entryId.value, payload)
      showNotification('Entry updated successfully', 'success')
    } else {
      storage.createEntry(payload)
      showNotification('Entry saved successfully', 'success')
    }
    resetForm()
    renderList(onEdit)
  } catch (e) {
    showNotification(e.message || 'Error saving entry', 'error')
  }
})

els.clearBtn.addEventListener('click', (ev) => {
  ev.preventDefault()
  resetForm()
  showNotification('Form cleared', 'info')
})

// Update button visibility on form changes
[els.date, els.mood, els.activity, els.note].forEach(el => {
  el.addEventListener('change', updateClearButtonVisibility)
  el.addEventListener('input', updateClearButtonVisibility)
})

function onEdit(entry){
  populateForm(entry)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Subscribe to storage changes for reactive updates
storage.subscribe(() => {
  renderList(onEdit)
})

// Initialize
setDefaultDate()
renderList(onEdit)
