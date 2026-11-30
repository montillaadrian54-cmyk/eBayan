import { useState } from 'react'
import { MODULES } from '../modules'
import { inp, pri, gh } from '../ui'
import { Modal } from './Common'

const getResidentName = (resident) =>
  resident.full_name ||
  [resident.first_name, resident.middle_name, resident.last_name]
    .filter(Boolean)
    .join(' ')

const normalizeName = (name) => String(name || '').trim().toLowerCase()

const getTodayDateString = () => {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${today.getFullYear()}-${month}-${day}`
}

const isResidentAutocompleteField = (name, key) =>
  (name === 'certificates' && key === 'resident_name') ||
  (name === 'transactions' && key === 'resident_name') ||
  (name === 'permits' && key === 'applicant') ||
  (name === 'complaints' &&
    (key === 'complainant' || key === 'respondent'))

export function Form({
  name,
  row,
  rows,
  residents = [],
  onClose,
  onSave,
}) {
  const { fields } = MODULES[name]

  const [f, setF] = useState(row)
  const [err, setErr] = useState('')
  const [residentSearchKey, setResidentSearchKey] = useState('')

  const save = async (event) => {
    event.preventDefault()
    setErr('')

    const missingField = fields.find(
      (field) => field[3] && !String(f[field[0]] ?? '').trim()
    )

    if (missingField) {
      setErr(missingField[1] + ' is required.')
      return
    }

    const contactNumber = String(f.contact_number ?? '').trim()

    if (
      name === 'residents' &&
      contactNumber &&
      !/^(?:09\d{9}|\+639\d{9})$/.test(contactNumber)
    ) {
      setErr(
        'Contact no. must be 09 followed by 9 digits, or +639 followed by 9 digits.'
      )
      return
    }

    if (name === 'residents' && f.birth_date > getTodayDateString()) {
      setErr('Birth date cannot be in the future.')
      return
    }

    if (
      name === 'permits' &&
      f.application_date &&
      f.expiry &&
      f.application_date > f.expiry
    ) {
      setErr('Application date cannot be after the expiry date.')
      return
    }

    const key = fields[0][0]
    const value = String(f[key] ?? '').trim()

    const duplicate = rows.some(
      (record) =>
        record.id !== f.id &&
        String(record[key] ?? record.code ?? '').toLowerCase() ===
          value.toLowerCase()
    )

    if (duplicate) {
      setErr(
        'A record with this ' +
          fields[0][1].toLowerCase() +
          ' already exists.'
      )
      return
    }

    let form = { ...f, [key]: value }

    if (name === 'residents') {
      form.contact_number = contactNumber
    }

    const linkedResidentField =
      name === 'transactions' || name === 'certificates'
        ? 'resident_name'
        : name === 'permits'
          ? 'applicant'
          : null

    if (linkedResidentField) {
      const typedName = normalizeName(f[linkedResidentField])
      const matchingResidents = residents.filter(
        (resident) => normalizeName(getResidentName(resident)) === typedName
      )
      const selectedResident = residents.find(
        (resident) =>
          String(resident.id) === String(f.related_resident_id) &&
          normalizeName(getResidentName(resident)) === typedName
      )
      const resident =
        selectedResident ||
        (matchingResidents.length === 1 ? matchingResidents[0] : null)

      if (!resident) {
        setErr(
          matchingResidents.length > 1
            ? 'More than one resident has this name. Select the correct resident from the suggestions.'
            : 'Resident not found. Select a resident from the suggestions before saving.'
        )
        return
      }

      form = {
        ...form,
        related_resident_id: resident.id,
        [linkedResidentField]: getResidentName(resident),
      }
    }

    const error = await onSave(form)
    if (error) setErr(error)
  }

  return (
    <Modal
      title={(f.id ? 'Update' : 'Add') + ' record'}
      onClose={onClose}
    >
      <form onSubmit={save} noValidate className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map(([key, label, type, required, options]) => {
            const isResidentField = isResidentAutocompleteField(name, key)

            return (
              <label key={key} className="block text-sm">
                {label}
                {required && <span className="text-red-500"> *</span>}

                {isResidentField ? (
                  <div className="relative">
                    <input
                      className={inp}
                      type="text"
                      autoComplete="off"
                      value={f[key] ?? ''}
                      aria-autocomplete="list"
                      aria-expanded={residentSearchKey === key}
                      onFocus={() => setResidentSearchKey(key)}
                      onChange={(event) => {
                        const next = {
                          ...f,
                          [key]: event.target.value,
                        }

                        if (
                          (name === 'transactions' &&
                            key === 'resident_name') ||
                          (name === 'certificates' &&
                            key === 'resident_name') ||
                          (name === 'permits' && key === 'applicant') ||
                          (name === 'complaints' && key === 'complainant')
                        ) {
                          next.related_resident_id = ''
                        }

                        setF(next)
                        setResidentSearchKey(key)
                      }}
                    />

                    {residentSearchKey === key &&
                      String(f[key] ?? '').trim() && (
                        <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                          {residents
                            .filter((resident) =>
                              normalizeName(
                                getResidentName(resident)
                              ).includes(normalizeName(f[key]))
                            )
                            .slice(0, 8)
                            .map((resident) => (
                              <li key={resident.id}>
                                <button
                                  type="button"
                                  className="w-full px-3 py-2 text-left hover:bg-teal-50"
                                  onClick={() => {
                                    const next = {
                                      ...f,
                                      [key]: getResidentName(resident),
                                    }

                                    if (
                                      name !== 'complaints' ||
                                      key === 'complainant'
                                    ) {
                                      next.related_resident_id = resident.id
                                    }

                                    setF(next)
                                    setResidentSearchKey('')
                                    setErr('')
                                  }}
                                >
                                  <span className="block font-medium">
                                    {getResidentName(resident)}
                                  </span>
                                  <span className="block text-xs text-slate-500">
                                    {resident.purok || 'Purok not set'}
                                    {resident.archived ? ' · Archived' : ''}
                                  </span>
                                </button>
                              </li>
                            ))}

                          {!residents.some((resident) =>
                            normalizeName(
                              getResidentName(resident)
                            ).includes(normalizeName(f[key]))
                          ) && (
                            <li className="px-3 py-2 text-sm text-slate-500">
                              No matching residents.
                            </li>
                          )}
                        </ul>
                      )}
                  </div>
                ) : type === 'select' ? (
                  <select
                    className={inp}
                    value={f[key] ?? ''}
                    onChange={(event) =>
                      setF({ ...f, [key]: event.target.value })
                    }
                  >
                    <option value="">Select…</option>
                    {options.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    className={inp}
                    type={
                      name === 'residents' && key === 'contact_number'
                        ? 'tel'
                        : type
                    }
                    inputMode={
                      name === 'residents' && key === 'contact_number'
                        ? 'tel'
                        : undefined
                    }
                    placeholder={
                      name === 'residents' && key === 'contact_number'
                        ? '09XXXXXXXXX or +639XXXXXXXXX'
                        : undefined
                    }
                    value={f[key] ?? ''}
                    max={
                      name === 'residents' && key === 'birth_date'
                        ? getTodayDateString()
                        : name === 'permits' && key === 'application_date'
                          ? f.expiry || undefined
                          : undefined
                    }
                    min={
                      name === 'permits' && key === 'expiry'
                        ? f.application_date || undefined
                        : undefined
                    }
                    onChange={(event) =>
                      setF({ ...f, [key]: event.target.value })
                    }
                  />
                )}
              </label>
            )
          })}
        </div>

        {err && <p className="text-sm text-red-600">{err}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" className={gh} onClick={onClose}>
            Cancel
          </button>
          <button className={pri}>Save</button>
        </div>
      </form>
    </Modal>
  )
}