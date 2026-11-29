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
  const [residentSearchOpen, setResidentSearchOpen] = useState(false)

  const save = async (event) => {
    event.preventDefault()

    const missingField = fields.find(
      (field) => field[3] && !String(f[field[0]] ?? '').trim()
    )

    if (missingField) {
      setErr(missingField[1] + ' is required.')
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

    if (name === 'certificates') {
      const typedName = normalizeName(f.resident_name)
      const matchingResidents = residents.filter(
        (resident) => normalizeName(getResidentName(resident)) === typedName
      )
      const selectedResident = residents.find(
        (resident) =>
          String(resident.id) === String(f.related_resident_id)
      )
      const resident =
        selectedResident ||
        (matchingResidents.length === 1 ? matchingResidents[0] : null)

      if (!resident) {
        setErr(
          matchingResidents.length > 1
            ? 'More than one resident has this name. Select the correct resident from the suggestions.'
            : 'Resident not found. Select a resident from the Residents list before saving.'
        )
        return
      }

      form = {
        ...form,
        related_resident_id: resident.id,
        resident_name: getResidentName(resident),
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
      <form onSubmit={save} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map(([key, label, type, required, options]) => (
            <label key={key} className="block text-sm">
              {label}
              {required && <span className="text-red-500"> *</span>}

              {name === 'certificates' && key === 'resident_name' ? (
                <div className="relative">
                  <input
                    className={inp}
                    type="text"
                    autoComplete="off"
                    value={f[key] ?? ''}
                    aria-autocomplete="list"
                    aria-expanded={residentSearchOpen}
                    onFocus={() => setResidentSearchOpen(true)}
                    onChange={(event) => {
                      setF({
                        ...f,
                        resident_name: event.target.value,
                        related_resident_id: '',
                      })
                      setResidentSearchOpen(true)
                    }}
                  />

                  {residentSearchOpen && String(f[key] ?? '').trim() && (
                    <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                      {residents
                        .filter((resident) =>
                          normalizeName(getResidentName(resident)).includes(
                            normalizeName(f[key])
                          )
                        )
                        .slice(0, 8)
                        .map((resident) => (
                          <li key={resident.id}>
                            <button
                              type="button"
                              className="w-full px-3 py-2 text-left hover:bg-teal-50"
                              onClick={() => {
                                setF({
                                  ...f,
                                  resident_name: getResidentName(resident),
                                  related_resident_id: resident.id,
                                })
                                setResidentSearchOpen(false)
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
                        normalizeName(getResidentName(resident)).includes(
                          normalizeName(f[key])
                        )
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
                  type={type}
                  value={f[key] ?? ''}
                  onChange={(event) =>
                    setF({ ...f, [key]: event.target.value })
                  }
                />
              )}
            </label>
          ))}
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