import {getEntries, deleteEntry} from './storage.js'

const $ = sel => document.querySelector(sel)

// Emoji map for moods
const moodEmojis = {
  'Happy': '😊',
  'Calm': '😌',
  'Stressed': '😰',
  'Sad': '😢',
  'Productive': '🚀'
}

export function renderList(onEdit){
  const container = $('#entries')
  const empty = $('#empty')
  const entries = getEntries()
  container.innerHTML = ''
  
  if(!entries.length){ 
    empty.style.display = 'block'
    return 
  }
  
  empty.style.display = 'none'

  entries.forEach((e, index) => {
    const card = document.createElement('article')
    card.className = 'entry'
    card.style.animationDelay = `${index * 0.05}s`
    
    const emoji = moodEmojis[e.mood] || '📝'
    const formattedDate = formatDate(e.date)
    const activity = e.activity ? `${escapeHtml(e.activity)}` : 'No activity'
    
    card.innerHTML = `
      <div class="entry-header">
        <span class="mood-emoji">${emoji}</span>
        <div class="entry-title">
          <h3>${escapeHtml(e.mood)}</h3>
          <div class="meta">${formattedDate}</div>
        </div>
      </div>
      <div class="entry-body">
        <div class="activity">
          <strong>Activity:</strong> ${activity}
        </div>
        ${e.note ? `<div class="note">${escapeHtml(e.note)}</div>` : ''}
      </div>
      <div class="card-actions">
        <button class="btn-sm edit" title="Edit entry">✏️ Edit</button>
        <button class="btn-sm delete" title="Delete entry">🗑️ Delete</button>
      </div>
    `
    
    const editBtn = card.querySelector('.edit')
    const delBtn = card.querySelector('.delete')
    
    editBtn.addEventListener('click', ()=> onEdit(e))
    delBtn.addEventListener('click', () => deleteConfirm(e.id, onEdit))
    
    container.appendChild(card)
  })
}

function deleteConfirm(id, onEdit) {
  const modal = createConfirmModal('Delete this entry?', ['Cancel', 'Delete'])
  modal.onChoice = (choice) => {
    if (choice === 'Delete') {
      try {
        deleteEntry(id)
        renderList(onEdit)
        showNotification('Entry deleted', 'success')
      } catch (e) {
        showNotification('Error deleting entry', 'error')
      }
    }
  }
}

export function showNotification(message, type = 'info') {
  const notification = document.createElement('div')
  notification.className = `notification notification-${type}`
  notification.textContent = message
  document.body.appendChild(notification)
  
  setTimeout(() => {
    notification.classList.add('fade-out')
    setTimeout(() => notification.remove(), 300)
  }, 3000)
}

function createConfirmModal(message, options) {
  const modal = document.createElement('div')
  modal.className = 'modal-overlay'
  modal.innerHTML = `
    <div class="modal">
      <p>${escapeHtml(message)}</p>
      <div class="modal-actions"></div>
    </div>
  `
  
  const actionsDiv = modal.querySelector('.modal-actions')
  
  options.forEach(option => {
    const btn = document.createElement('button')
    btn.textContent = option
    btn.className = 'modal-btn'
    if (option === 'Delete') btn.classList.add('danger')
    
    btn.addEventListener('click', () => {
      modal.onChoice?.(option)
      modal.remove()
    })
    
    actionsDiv.appendChild(btn)
  })
  
  document.body.appendChild(modal)
  return modal
}

function formatDate(dateStr) {
  try {
    const date = new Date(dateStr + 'T00:00:00')
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return dateStr
  }
}

function escapeHtml(s){
  if(!s && s !== 0) return ''
  const div = document.createElement('div')
  div.textContent = s
  return div.innerHTML
}
