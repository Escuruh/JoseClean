import { useState } from 'react'

export function FormZipcode() {
  const [zip, setZip] = useState('')

  const submit = (e) => {
    e.preventDefault()
    alert('ZIP: ' + zip)
  }

  return (
    <form onSubmit={submit}>
      <input value={zip} onChange={e => setZip(e.target.value)} placeholder="ZIP code" />
      <button>Buscar</button>
    </form>
  )
}
