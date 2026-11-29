import { useState } from 'react'
import { MODULES } from '../modules'
import { inp, pri, gh } from '../ui'
import { Modal } from './Common'

/**
 * Builds a resident's display name from `full_name` or individual name parts.
 *
 * @param {Object} resident - Resident record object
 * @returns {string} Full formatted name
 */
const getResidentName = (resident) =>
  resident.full_name ||
  [resident.first_name, resident.middle_name, resident.last_name]
    .filter(Boolean)
    .join(' ')

/**
 * Normalizes a name string for case-insensitive and whitespace-trimmed comparisons.
 *
 * @param {string} name - Raw name string
 * @returns {string} Lowercase, trimmed name
 */
const normalizeName = (name) => String(name || '').trim().toLowerCase()

/**
 * Dynamic Create / Update Modal Form Component
 * Generates form inputs dynamically based on module definitions in `MODULES`.
 * Includes field validation, duplicate code checking, and a resident autocomplete
 * lookup specifically for the `certificates` module.
 *
 * @param {Object}   props
 * @param {string}   props.name           - Active module key (e.g., 'residents', 'certificates')
 * @param {Object}   props.row            - Initial record values (empty template for new, populated for edit)
 * @param {Array}    props.rows           - Existing module records used to check for duplicate primary codes
 * @param {Array}    [props.residents=[]] - Master list of residents for certificate autocomplete lookup
 * @param {Function} props.onClose        - Callback to close the modal
 * @param {Function} props.onSave         - Async handler to persist the record => Promise<string | null>
 */
export function Form({
  name,
  row,
  rows,
  residents = [],
  onClose,
  onSave,
}) {
  // Retrieve field definitions for the current module
  const { fields } = MODULES[name]

  const [f, setF] = useState(row)
  const [err, setErr] = useState('')
  const [residentSearchOpen, setResidentSearchOpen] = useState(false)

  /**
   * Validates inputs, checks for duplicate codes, resolves resident links
   * (for certificates), and submits the normalized payload.
   */
  const save = async (event) => {
    event.preventDefault()

    // 1. Required Field Validation
    // Tuple index [0] = field key, [1] = label, [3] = required boolean
    const missingField = fields.find(
      (field) => field[3] && !String(f[field[0]] ?? '').trim()
    )

    if (missingField) {
      setErr(missingField[1] + ' is required.')
      return
    }

    // 2. Duplicate Primary Code Check
    // Assumes the first field in the module definition (fields[0]) is the unique identifier/code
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

    // 3. Certificate-Specific Resident Verification
    // Ensures the certificate is linked to a valid, unambiguous resident record
    if (name === 'certificates') {
      const typedName = normalizeName(f.resident_name)
      const matchingResidents = residents.filter(
        (resident) => normalizeName(getResidentName(resident)) === typedName
      )
      const selectedResident = residents.find(
        (resident) =>
          String(resident.id) === String(f.related_resident_id)
      )

      // Prefer explicitly selected ID from dropdown; fallback to exact unique name match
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

      // Attach canonical resident ID and standardized full name
      form = {
        ...form,
        related_resident_id: resident.id,
        resident_name: getResidentName(resident),
      }
    }

    // 4. Persist Record & Display Backend Error if Any
    const error = await onSave(form)
    if (error) setErr(error)
  }

  return (
    <Modal
      title={(f.id ? 'Update' : 'Add') + ' record'}
      onClose={onClose}
    >
      <form onSubmit={save} className="space-y-3">
        {/* Responsive 2-column field grid */}
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map(([key, label, type, required, options]) => (
            <label key={key} className="block text-sm">
              {label}
              {required && <span className="text-red-500"> *</span>}

              {/* CASE A: Certificate Resident Autocomplete Combobox */}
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
                      // Clear related_resident_id whenever the user manually edits the name
                      setF({
                        ...f,
                        resident_name: event.target.value,
                        related_resident_id: '',
                      })
                      setResidentSearchOpen(true)
                    }}
                  />

                  {/* Filtered Resident Suggestions Dropdown (Max 8 results) */}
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

                      {/* Empty Search State */}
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
                /* CASE B: Standard Dropdown Select */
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
                /* CASE C: Standard Text, Number, or Date Input */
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

        {/* Validation / Submission Error Banner */}
        {err && <p className="text-sm text-red-600">{err}</p>}

        {/* Form Action Buttons */}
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