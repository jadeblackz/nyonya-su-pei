import './styles.css'

const WEB3FORMS_ACCESS_KEY = '95821aae-f5b8-4889-bfe2-c40ace87b6e2'
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'
const FORM_ERROR_MESSAGE =
  'Could not send. Please call or WhatsApp +60 16-414 1416, or email nyonyasupei@gmail.com.'

// Mobile menu (native dialog)
const menu = document.getElementById('mobile-menu') as HTMLDialogElement | null
const openBtn = document.getElementById('menu-open')
const closeBtn = document.getElementById('menu-close')

openBtn?.addEventListener('click', () => {
  menu?.showModal()
  openBtn.setAttribute('aria-expanded', 'true')
})
closeBtn?.addEventListener('click', () => {
  menu?.close()
  openBtn?.setAttribute('aria-expanded', 'false')
})
menu?.addEventListener('close', () => {
  openBtn?.setAttribute('aria-expanded', 'false')
})
menu?.addEventListener('click', (e) => {
  if (e.target === menu) menu.close()
})

// Book page: experience type toggle
const typeButtons = document.querySelectorAll<HTMLButtonElement>('[data-experience]')
const typeInput = document.getElementById('experience-type') as HTMLInputElement | null

typeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const value = btn.dataset.experience || ''
    typeButtons.forEach((b) => {
      const on = b === btn
      b.setAttribute('aria-pressed', on ? 'true' : 'false')
      b.className = on
        ? 'rounded-lg px-4 py-4 text-left transition-colors duration-150 bg-teal-soft ring-2 ring-teal'
        : 'rounded-lg px-4 py-4 text-left transition-colors duration-150 bg-paper shadow-card hover:bg-paper-deep'
    })
    if (typeInput) typeInput.value = value
  })
})

// Book page: guest count controls
const guestsInput = document.getElementById('guests') as HTMLInputElement | null
const guestsCount = document.getElementById('guests-count')
const guestButtons = document.querySelectorAll<HTMLButtonElement>('[data-guests]')

guestButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!guestsInput || !guestsCount) return
    const current = Number.parseInt(guestsInput.value, 10) || 2
    const change = btn.dataset.guests === 'increase' ? 1 : -1
    const guests = Math.min(12, Math.max(1, current + change))
    guestsInput.value = String(guests)
    guestsCount.textContent = String(guests)
  })
})

async function submitBooking(form: HTMLFormElement, note: HTMLElement, button: HTMLButtonElement) {
  if (button.disabled) return
  const originalButtonText = button.textContent || 'Send my request'
  const hint = document.getElementById('book-form-hint')
  const formData = new FormData(form)
  if (!formData.has('botcheck')) formData.delete('botcheck')
  const payload = {
    access_key: WEB3FORMS_ACCESS_KEY,
    ...Object.fromEntries(formData.entries()),
  }

  button.disabled = true
  button.textContent = 'Sending…'
  note.hidden = false
  note.textContent = 'Sending…'
  note.focus()

  try {
    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    })
    const result = (await response.json()) as { success?: boolean }
    if (!response.ok || result.success === false) throw new Error('Web3Forms submission failed')
    note.textContent = 'Thank you. We will confirm by phone or WhatsApp.'
    if (hint) hint.hidden = true
    form.reset()
    button.textContent = 'Request sent'
  } catch {
    note.textContent = FORM_ERROR_MESSAGE
    button.disabled = false
    button.textContent = originalButtonText
  }
}

const bookForm = document.getElementById('book-form') as HTMLFormElement | null
bookForm?.addEventListener('submit', (e) => {
  e.preventDefault()
  if (!bookForm.checkValidity()) {
    bookForm.reportValidity()
    return
  }
  const note = document.getElementById('book-form-note')
  const button = bookForm.querySelector<HTMLButtonElement>('button[type="submit"]')
  if (note && button) void submitBooking(bookForm, note, button)
})

const WAITLIST_WEB3FORMS_ACCESS_KEY = '74f157b2-f1ea-481b-a896-c4c7d1722bee'

async function submitWaitlist(form: HTMLFormElement, note: HTMLElement, button: HTMLButtonElement) {
  if (button.disabled) return
  const originalButtonText = button.textContent || 'Join the waiting list'
  const formData = new FormData(form)
  const payload = {
    access_key: WAITLIST_WEB3FORMS_ACCESS_KEY,
    ...Object.fromEntries(formData.entries()),
  }

  button.disabled = true
  button.textContent = 'Sending…'
  note.hidden = false
  note.textContent = 'Sending…'
  note.focus()

  try {
    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    })
    const result = (await response.json()) as { success?: boolean }
    if (!response.ok || result.success === false) throw new Error('Web3Forms submission failed')
    note.textContent = 'You are on the waiting list. We will write when the kitchen opens.'
    form.reset()
    button.textContent = 'Added to the list'
  } catch {
    note.textContent = FORM_ERROR_MESSAGE
    button.disabled = false
    button.textContent = originalButtonText
  }
}

const waitForm = document.getElementById('waitlist-form') as HTMLFormElement | null
const waitInterestInput = waitForm?.querySelector<HTMLInputElement>('input[name="interest"]')
const waitInterestButtons = waitForm?.querySelectorAll<HTMLButtonElement>('[data-interest]')

function updateWaitlistInterests() {
  if (!waitInterestInput || !waitInterestButtons) return
  const selected = Array.from(waitInterestButtons)
    .filter((button) => button.getAttribute('aria-pressed') === 'true')
    .map((button) => button.dataset.interest || '')
    .filter(Boolean)
  waitInterestInput.value = selected.join(', ')
}

waitInterestButtons?.forEach((button) => {
  button.addEventListener('click', () => {
    const selected = button.getAttribute('aria-pressed') !== 'true'
    button.setAttribute('aria-pressed', selected ? 'true' : 'false')
    button.className = selected
      ? 'rounded-lg px-4 py-4 text-left text-lg font-medium bg-teal-soft ring-2 ring-teal'
      : 'rounded-lg px-4 py-4 text-left text-lg font-medium bg-paper shadow-card'
    updateWaitlistInterests()
  })
})

waitForm?.addEventListener('submit', (e) => {
  e.preventDefault()
  if (!waitForm.checkValidity()) {
    waitForm.reportValidity()
    return
  }
  updateWaitlistInterests()
  const note = document.getElementById('waitlist-note')
  const button = waitForm.querySelector<HTMLButtonElement>('button[type="submit"]')
  if (note && button) void submitWaitlist(waitForm, note, button)
})
