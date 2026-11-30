import { useEffect, useLayoutEffect, useState, useCallback, useRef } from 'react'
import { supabase } from './supabase'
import { MODULES } from './modules'
import { Seal } from './components/Common'
import { Login } from './components/Login'
import { Dashboard } from './components/Dashboard'
import { Module } from './components/Module'
import { Search } from './components/Search'
import { Reports } from './components/Reports'
import { Access } from './components/Access'

const navIcons = {
  dashboard: <><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9M9 21v-7h6v7" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
  residents: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 4.6V20" /></>,
  transactions: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></>,
  certificates: <><path d="M6 3h8l5 5v8M14 3v6h5M6 7H4v14h11v-2" /><circle cx="17" cy="17" r="3" /><path d="m15.5 19.5-.5 3 2-1 2 1-.5-3" /></>,
  complaints: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 4a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" /><path d="M8 12h8M8 9h5" /></>,
  permits: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5M9 10h6M9 14h6M9 18h3" /></>,
  reports: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  access: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" /><path d="M9 11a3 3 0 1 1 6 0M8 17a4 4 0 0 1 8 0" /></>,
  logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
}

function NavIcon({ name }) {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {navIcons[name]}
    </svg>
  )
}

const empty = () =>
  Object.fromEntries(Object.keys(MODULES).map((k) => [k, []]))

const normalizeRow = (name, row) => {
  if (name === 'transactions') return { ...row, code: row.code ?? row.transaction_code, resident_name: row.resident_name ?? row.related_resident_name ?? row.payor_payee, record_date: row.record_date ?? row.date }
  if (name === 'certificates') return { ...row, code: row.code ?? row.control_number ?? row.certificate_code, resident_name: row.resident_name ?? row.related_resident_name, record_date: row.record_date ?? row.issue_date }
  if (name === 'complaints') return { ...row, code: row.code ?? row.complaint_code, complainant: row.complainant ?? row.complainant_name, respondent: row.respondent ?? row.respondent_name, nature: row.nature ?? row.type, record_date: row.record_date ?? row.incident_date }
  if (name === 'permits') return {
    ...row,
    code: row.code ?? row.permit_code,
    applicant: row.applicant ?? row.applicant_name,
    business_or_project_name: row.business_or_project_name ?? '',
    location_purok: row.location_purok ?? '',
    application_date: row.application_date ?? row.applicationDate ?? row.record_date ?? '',
    expiry: row.expiry ?? row.expiry_date
  }

  return row
}

const normalizeResidentName = (name) =>
  String(name || '').trim().toLowerCase()

export default function App() {
  const [session, setSession] = useState(undefined)
  const [page, setPage] = useState('dashboard')
  const [isDarkMode, setIsDarkMode] = useState(
    () => localStorage.getItem('ebayan-theme') === 'dark'
  )
  const [indicatorStyle, setIndicatorStyle] = useState({ opacity: 0 })
  const navItemsRef = useRef(null)

  const [data, setData] = useState(empty)
  const [users, setUsers] = useState([])
  const [loaded, setLoaded] = useState(false)

  useLayoutEffect(() => {
  document.documentElement.classList.toggle(
    'dark',
    Boolean(session) && isDarkMode
  )
  localStorage.setItem('ebayan-theme', isDarkMode ? 'dark' : 'light')
}, [isDarkMode, session])

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const buttons = navItemsRef.current?.querySelectorAll('[data-nav-page]')
      const activeButton = Array.from(buttons ?? []).find(
        button => button.dataset.navPage === page
      )

      if (!activeButton) return

      setIndicatorStyle({
        width: `${activeButton.offsetWidth}px`,
        height: `${activeButton.offsetHeight}px`,
        transform: `translate(${activeButton.offsetLeft}px, ${activeButton.offsetTop}px)`,
        opacity: 1,
      })
    }

    updateIndicator()
    window.addEventListener('resize', updateIndicator)

    return () => window.removeEventListener('resize', updateIndicator)
  }, [page, users])

  // Authentication
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  // Load database records
  const load = useCallback(async () => {
    const keys = Object.keys(MODULES)

    const res = await Promise.all(
      keys.map((k) =>
        supabase
          .from(k)
          .select('*')
          .order('created_at', { ascending: false })
      )
    )

    setData(
      Object.fromEntries(
        keys.map((k, i) => [
          k,
          (res[i].data || []).map((row) =>
            normalizeRow(k, row)
          ),
        ])
      )
    )

    const { data: u } = await supabase
      .from('profiles')
      .select('*')
      .order('display_name')

    setUsers(u || [])
    setLoaded(true)
  }, [])

  // Real-time sync
  // Any change by any user reloads everyone's data
  useEffect(() => {
    if (!session) return

    load()

    const ch = supabase.channel('ebayan-sync')

    ;[...Object.keys(MODULES), 'profiles'].forEach((t) =>
      ch.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: t,
        },
        load
      )
    )

    ch.subscribe()

    return () => {
      supabase.removeChannel(ch)
    }
  }, [session, load])

  // Save or update records
    const saveRow = async (name, f) => {
    const fieldPayload = Object.fromEntries(
      MODULES[name].fields.map(([key, , type]) => [
        key,
        f[key] === '' || f[key] == null
          ? null
          : type === 'number'
            ? Number(f[key])
            : f[key],
      ])
    )

    const residentRows = data.residents || []
    const getResidentDisplayName = (resident) =>
      resident.full_name ||
      [resident.first_name, resident.middle_name, resident.last_name]
        .filter(Boolean)
        .join(' ')

    const findResident = (value, selectedId) => {
      const normalizedName = normalizeResidentName(value)
      const matches = residentRows.filter(
        (resident) =>
          normalizeResidentName(getResidentDisplayName(resident)) ===
          normalizedName
      )
      const selected = residentRows.find(
        (resident) =>
          String(resident.id) === String(selectedId) &&
          normalizeResidentName(getResidentDisplayName(resident)) ===
            normalizedName
      )

      return {
        resident: selected || (matches.length === 1 ? matches[0] : null),
        matches,
      }
    }

    let payload

    if (name === 'residents') {
      const firstName = String(fieldPayload.first_name || '').trim()
      const middleName = String(fieldPayload.middle_name || '').trim()
      const lastName = String(fieldPayload.last_name || '').trim()
      const fullName = [firstName, middleName, lastName]
        .filter(Boolean)
        .join(' ')

      payload = {
        resident_code: fieldPayload.resident_code,
        full_name: fullName,
        first_name: firstName,
        middle_name: middleName,
        last_name: lastName,
        birth_date: fieldPayload.birth_date || '',
        sex: fieldPayload.sex || '',
        civil_status: fieldPayload.civil_status || '',
        purok: fieldPayload.purok,
        address: '',
        contact_number: fieldPayload.contact_number || '',
        occupation: fieldPayload.occupation || '',
        voter_status: fieldPayload.voter_status || 'Not registered',
        household_number: '',
        status: 'Active',
        notes: '',
      }
    } else if (name === 'transactions') {
      const { resident, matches } = findResident(
        fieldPayload.resident_name,
        f.related_resident_id
      )

      if (!resident) {
        return matches.length > 1
          ? 'More than one resident has this name. Select the correct resident from the suggestions.'
          : 'Resident not found. Select a registered resident from the suggestions before saving.'
      }

      const residentName = getResidentDisplayName(resident)

      payload = {
        transaction_code: fieldPayload.code,
        type: fieldPayload.type,
        date: fieldPayload.record_date,
        amount: fieldPayload.amount,
        payor_payee: residentName,
        related_resident_id: resident.id,
        related_resident_name: residentName,
        description: '',
      }
    } else if (name === 'certificates') {
      const { resident, matches } = findResident(
        fieldPayload.resident_name,
        f.related_resident_id
      )

      if (!resident) {
        return matches.length > 1
          ? 'More than one resident has this name. Select the correct resident from the suggestions.'
          : 'Resident not found. Select a resident from the Residents list before saving.'
      }

      const { data: currentResident, error: residentError } = await supabase
        .from('residents')
        .select('id, full_name, first_name, middle_name, last_name')
        .eq('id', resident.id)
        .maybeSingle()

      if (residentError) return residentError.message
      if (!currentResident) {
        return 'Resident not found in the Residents table. Refresh the list and try again.'
      }

      payload = {
        certificate_code: fieldPayload.code,
        control_number: fieldPayload.code,
        type: fieldPayload.type,
        issue_date: fieldPayload.record_date,
        related_resident_id: currentResident.id,
        related_resident_name: getResidentDisplayName(currentResident),
        purpose: fieldPayload.purpose || '',
        status: 'Pending',
      }
    } else if (name === 'complaints') {
      let complainantResident = null

      if (f.related_resident_id) {
        complainantResident = residentRows.find(
          (resident) =>
            String(resident.id) === String(f.related_resident_id) &&
            normalizeResidentName(getResidentDisplayName(resident)) ===
              normalizeResidentName(fieldPayload.complainant)
        )

        if (!complainantResident) {
          return 'The selected complainant is no longer in the Residents list. Select them again or enter a name manually.'
        }
      }

      payload = {
        complaint_code: fieldPayload.code,
        type: fieldPayload.nature,
        incident_date: fieldPayload.record_date,
        complainant_name: fieldPayload.complainant,
        respondent_name: fieldPayload.respondent || '',
        related_resident_id: complainantResident?.id || '',
        description: fieldPayload.nature,
        action_taken: '',
        status: fieldPayload.status,
      }
    } else if (name === 'permits') {
      const { resident, matches } = findResident(
        fieldPayload.applicant,
        f.related_resident_id
      )

      if (!resident) {
        return matches.length > 1
          ? 'More than one resident has this name. Select the correct resident from the suggestions.'
          : 'Applicant not found. Select a registered resident from the suggestions before saving.'
      }

      payload = {
        permit_code: fieldPayload.code,
        type: fieldPayload.type,
        application_date: fieldPayload.application_date || '',
        expiry_date: fieldPayload.expiry || '',
        related_resident_id: resident.id,
        applicant_name: getResidentDisplayName(resident),
        business_or_project_name:
          fieldPayload.business_or_project_name || '',
        location_purok: fieldPayload.location_purok || '',
        remarks: '',
        status: fieldPayload.status,
      }
    }

    if (!f.id) {
      payload.id = crypto.randomUUID()
      payload.created_by = session.user.id
      payload.created_by_name = me?.display_name || ''
    }

    const { error } = f.id
      ? await supabase.from(name).update(payload).eq('id', f.id)
      : await supabase.from(name).insert(payload)

    if (error) {
      return error.code === '23505'
        ? 'A record with this code already exists.'
        : error.message
    }

    load()
  }

  const toggleArchive = async (name, r) => {
    const { error } = await supabase
      .from(name)
      .update({ archived: !r.archived })
      .eq('id', r.id)

    if (error) {
      if (error.message?.includes("'archived' column")) {
        return 'Archive setup is missing. Run supabase/archive-migration.sql in the Supabase SQL editor, then reload the app.'
      }

      return error.message
    }

    await load()
  }

  const updateUser = async (id, p) => {
    const { error } = await supabase
      .from('profiles')
      .update(p)
      .eq('id', id)

    if (error) return error.message

    await load()
  }

  const login = () => supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin }
  })

  // Loading state
  if (session === undefined) return null
  if (!session) return <Login onLogin={login} />

  const me = users.find(u => u.id === session.user.id)
  if (loaded && me?.status !== 'active') return (
    <div className="grid min-h-screen place-items-center bg-teal-50 p-4">
      <div className="max-w-sm rounded-2xl bg-white p-8 text-center shadow">
        <div className="flex justify-center">
          <img src="/eBayan.svg" alt="eBayan Logo" className="h-16 w-16 object-contain" />
        </div>
        <h1 className="mt-3 text-xl font-bold text-teal-900">Access pending</h1>
        <p className="mt-2 text-sm text-slate-600">Your account is not yet active. Ask a Barangay Official to activate it under Access Control.</p>
        <button className="mt-4 text-sm text-amber-700 underline" onClick={() => supabase.auth.signOut()}>Log out</button>
      </div>
    </div>
  )

  const isOfficial = me?.role === 'official'
  const nav = [['dashboard', 'Overview'], ['search', 'Global Search'], ...Object.entries(MODULES).map(([k, m]) => [k, m.label]), ['reports', 'Reports'], ...(isOfficial ? [['access', 'Access Control']] : [])]
  const title = nav.find(x => x[0] === page)[1]

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="sticky top-0 z-30 shrink-0 border-b-4 border-amber-500 bg-teal-900 p-3 text-teal-50 lg:sticky lg:top-0 lg:h-screen lg:min-h-0 lg:w-64 lg:self-start lg:flex lg:flex-col lg:border-b-0 lg:border-r-4 lg:overflow-hidden lg:p-4">
        <div className="mb-2 flex items-center gap-3 lg:mb-6">
          <img
            src="/eBayan.svg"
            alt="eBayan Logo"
            className="h-10 w-10 shrink-0 object-contain"
          />

          <div className="leading-tight">
            <p className="font-bold">eBayan</p>
            <p className="text-xs text-teal-300">
              Barangay Mahay
            </p>
          </div>
        </div>

        <nav className="-mx-1 overflow-x-auto px-1 pb-1 lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0">
          <div
            ref={navItemsRef}
            className="relative flex min-w-max gap-1 lg:block lg:min-w-0 lg:space-y-1"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-0 rounded-lg bg-amber-500 transition-[transform,width,height] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={indicatorStyle}
            />

            {nav.map(([k, l]) => (
              <button
                key={k}
                data-nav-page={k}
                onClick={() => setPage(k)}
                className={
                  'relative z-10 flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition-colors duration-200 motion-reduce:transition-none lg:w-full ' +
                  (page === k
                    ? 'font-semibold text-teal-950'
                    : 'text-teal-50 hover:bg-teal-800')
                }
              >
                <NavIcon name={k} />
                {l}
              </button>
            ))}
          </div>
        </nav>

        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-teal-50 transition-colors duration-200 hover:bg-teal-800 motion-reduce:transition-none lg:mt-auto"
        >
          <NavIcon name="logout" />
          Log out
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="flex flex-wrap items-center gap-2 border-b bg-white px-3 py-3 sm:px-4 md:gap-3 md:px-6">
          <h2 className="mr-auto text-lg font-semibold text-teal-900">{title}</h2>
          <span className="flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs text-teal-800">
            <span className="h-2 w-2 rounded-full bg-teal-500" />
            Cloud Synced · {users.filter(u => u.status === 'active').length} users
          </span>
          <span className="text-sm text-slate-600">{me?.display_name}</span>
          <button
            type="button"
            onClick={() => setIsDarkMode((current) => !current)}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className={
              'flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ' +
              (isDarkMode
                ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100')
            }
          >
            {isDarkMode ? (
              <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l-1.42 1.42m11.3-11.3 1.42-1.42" />
              </svg>
            ) : (
              <svg aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13z" />
              </svg>
            )}
          </button>
        </header>

        <main className="min-w-0 flex-1 p-3 sm:p-4 md:p-6">
          {page === 'dashboard' ? (
            <Dashboard data={data} />
          ) : page === 'search' ? (
            <Search data={data} />
          ) : page === 'reports' ? (
            <Reports data={data} />
          ) : page === 'access' && isOfficial ? (
            <Access users={users} updateUser={updateUser} />
          ) : (
            <Module
              key={page}
              name={page}
              rows={data[page]}
              residents={data.residents}
              saveRow={saveRow}
              toggleArchive={toggleArchive}
            />
          )}
        </main>
      </div>
    </div>
  )
}