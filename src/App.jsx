import {
  useEffect,
  useLayoutEffect,
  useState,
  useCallback,
  useRef,
} from 'react'

import { supabase } from './supabase'
import { MODULES } from './modules'
import { Seal } from './components/Common'
import { Login } from './components/Login'
import { Dashboard } from './components/Dashboard'
import { Module } from './components/Module'
import { Search } from './components/Search'
import { Reports } from './components/Reports'
import { Access } from './components/Access'

const empty = () =>
  Object.fromEntries(Object.keys(MODULES).map((k) => [k, []]))

const normalizeRow = (name, row) => {
  if (name === 'transactions') {
    return {
      ...row,
      code: row.code ?? row.transaction_code,
      resident_name:
        row.resident_name ??
        row.related_resident_name ??
        row.payor_payee,
      record_date: row.record_date ?? row.date,
    }
  }

  if (name === 'certificates') {
    return {
      ...row,
      code:
        row.code ??
        row.control_number ??
        row.certificate_code,
      resident_name:
        row.resident_name ??
        row.related_resident_name,
      record_date: row.record_date ?? row.issue_date,
    }
  }

  if (name === 'complaints') {
    return {
      ...row,
      code: row.code ?? row.complaint_code,
      complainant:
        row.complainant ?? row.complainant_name,
      respondent:
        row.respondent ?? row.respondent_name,
      nature: row.nature ?? row.type,
      record_date:
        row.record_date ?? row.incident_date,
    }
  }

  if (name === 'permits') {
    return {
      ...row,
      code: row.code ?? row.permit_code,
      applicant: row.applicant ?? row.applicant_name,
      business_or_project_name:
        row.business_or_project_name ?? '',
      location_purok: row.location_purok ?? '',
      application_date:
        row.application_date ??
        row.applicationDate ??
        row.record_date ??
        '',
      expiry: row.expiry ?? row.expiry_date,
    }
  }

  return row
}

export default function App() {
  const [session, setSession] = useState(undefined)
  const [page, setPage] = useState('dashboard')

  const [indicatorPage, setIndicatorPage] =
    useState('dashboard')

  const [highlightPage, setHighlightPage] =
    useState('dashboard')

  // Stores every navigation item passed by the indicator
  const [passedPages, setPassedPages] = useState([])

  const [indicatorStyle, setIndicatorStyle] =
    useState({ opacity: 0 })

  const navItemsRef = useRef(null)
  const indicatorRef = useRef(null)
  const animationFrameRef = useRef(null)
  const destinationRef = useRef(null)

  const [data, setData] = useState(empty)
  const [users, setUsers] = useState([])
  const [loaded, setLoaded] = useState(false)

  // Position the yellow navigation indicator
  useLayoutEffect(() => {
    const updateIndicator = () => {
      const buttons =
        navItemsRef.current?.querySelectorAll(
          '[data-nav-page]'
        )

      const activeButton = Array.from(buttons ?? []).find(
        (button) =>
          button.dataset.navPage === indicatorPage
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

    return () => {
      window.removeEventListener('resize', updateIndicator)
    }
  }, [indicatorPage])

  // Stop animation frame when component unmounts
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [])

  // Authentication
  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))

    const { data } = supabase.auth.onAuthStateChange(
      (_e, s) => setSession(s)
    )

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
      MODULES[name].fields.map(([k, , t]) => [
        k,
        f[k] === '' || f[k] == null
          ? null
          : t === 'number'
            ? Number(f[k])
            : f[k],
      ])
    )

    let payload

    // Residents
    if (name === 'residents') {
      const firstName = String(
        fieldPayload.first_name || ''
      ).trim()

      const middleName = String(
        fieldPayload.middle_name || ''
      ).trim()

      const lastName = String(
        fieldPayload.last_name || ''
      ).trim()

      const fullName = [
        firstName,
        middleName,
        lastName,
      ]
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
        voter_status:
          fieldPayload.voter_status || 'Not registered',
        household_number: '',
        status: 'Active',
        notes: '',
      }
    }

    // Transactions
    else if (name === 'transactions') {
      payload = {
        transaction_code: fieldPayload.code,
        type: fieldPayload.type,
        date: fieldPayload.record_date,
        amount: fieldPayload.amount,
        payor_payee: fieldPayload.resident_name || '',
        related_resident_name:
          fieldPayload.resident_name || '',
        description: '',
      }
    }

    // Certificates
    else if (name === 'certificates') {
      payload = {
        certificate_code: fieldPayload.code,
        control_number: fieldPayload.code,
        type: fieldPayload.type,
        issue_date: fieldPayload.record_date,
        related_resident_name: fieldPayload.resident_name,
        purpose: fieldPayload.purpose || '',
        status: 'Pending',
      }
    }

    // Complaints
    else if (name === 'complaints') {
      payload = {
        complaint_code: fieldPayload.code,
        type: fieldPayload.nature,
        incident_date: fieldPayload.record_date,
        complainant_name: fieldPayload.complainant,
        respondent_name: fieldPayload.respondent || '',
        description: fieldPayload.nature,
        action_taken: '',
        status: fieldPayload.status,
      }
    }

    // Permits
    else {
      payload = {
        permit_code: fieldPayload.code,
        type: fieldPayload.type,
        application_date:
          fieldPayload.application_date || '',
        expiry_date: fieldPayload.expiry || '',
        applicant_name: fieldPayload.applicant,
        business_or_project_name:
          fieldPayload.business_or_project_name || '',
        location_purok:
          fieldPayload.location_purok || '',
        remarks: '',
        status: fieldPayload.status,
      }
    }

    // Add metadata for new records
    if (!f.id) {
      payload.id = crypto.randomUUID()
      payload.created_by = session.user.id
      payload.created_by_name = me?.display_name || ''
    }

    // Insert or update
    const { error } = f.id
      ? await supabase
          .from(name)
          .update(payload)
          .eq('id', f.id)
      : await supabase
          .from(name)
          .insert(payload)

    if (error) {
      return error.code === '23505'
        ? 'A record with this code already exists.'
        : error.message
    }

    load()
  }

  // Archive or unarchive records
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

  // Update user information
  const updateUser = async (id, p) => {
    const { error } = await supabase
      .from('profiles')
      .update(p)
      .eq('id', id)

    if (error) return error.message

    await load()
  }

  // Google login
  const login = () =>
    supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    })

  // Loading state
  if (session === undefined) return null

  // Login screen
  if (!session) return <Login onLogin={login} />

  const me = users.find((u) => u.id === session.user.id)

  // Access pending screen
  if (loaded && me?.status !== 'active') {
    return (
      <div className="grid min-h-screen place-items-center bg-teal-50 p-4">
        <div className="max-w-sm rounded-2xl bg-white p-8 text-center shadow">
          <div className="flex justify-center">
            <img
              src="/eBayan.svg"
              alt="eBayan Logo"
              className="h-16 w-16 object-contain"
            />
          </div>

          <h1 className="mt-3 text-xl font-bold text-teal-900">
            Access pending
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Your account is not yet active. Ask a Barangay
            Official to activate it under Access Control.
          </p>

          <button
            className="mt-4 text-sm text-amber-700 underline"
            onClick={() => supabase.auth.signOut()}
          >
            Log out
          </button>
        </div>
      </div>
    )
  }

  // Navigation items
  const isOfficial = me?.role === 'official'

  const nav = [
    ['dashboard', 'Overview'],
    ['search', 'Global Search'],
    ...Object.entries(MODULES).map(([k, m]) => [
      k,
      m.label,
    ]),
    ['reports', 'Reports'],
    ...(isOfficial ? [['access', 'Access Control']] : []),
  ]

  // Seamless navigation with persistent passed-text highlighting
  const navigate = (target) => {
    const targetButton = Array.from(
      navItemsRef.current?.querySelectorAll(
        '[data-nav-page]'
      ) ?? []
    ).find((button) => button.dataset.navPage === target)

    if (!targetButton) return

    // Cancel any currently running overlap detection
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }

    destinationRef.current = target

    // Clear passed labels for the new navigation animation
    setPassedPages([])

    // Set indicator destination immediately.
    // CSS handles the uninterrupted sliding animation.
    setIndicatorPage(target)

    // Detect every navigation item the indicator passes over.
    const detectOverlap = () => {
      const indicator = indicatorRef.current

      if (!indicator || !destinationRef.current) return

      const indicatorRect = indicator.getBoundingClientRect()

      const buttons = Array.from(
        navItemsRef.current?.querySelectorAll(
          '[data-nav-page]'
        ) ?? []
      )

      const overlappingButton = buttons.find((button) => {
        const rect = button.getBoundingClientRect()

        return (
          indicatorRect.left < rect.right &&
          indicatorRect.right > rect.left &&
          indicatorRect.top < rect.bottom &&
          indicatorRect.bottom > rect.top
        )
      })

      const nextPage =
        overlappingButton?.dataset.navPage ?? null

      // IMPORTANT:
      // Passed labels are accumulated and never removed
      // during the animation, even after the indicator leaves.
      if (nextPage) {
        setPassedPages((current) =>
          current.includes(nextPage)
            ? current
            : [...current, nextPage]
        )
      }

      animationFrameRef.current =
        requestAnimationFrame(detectOverlap)
    }

    animationFrameRef.current =
      requestAnimationFrame(detectOverlap)
  }

  // Finish navigation when the indicator reaches its destination
  const handleIndicatorTransitionEnd = (event) => {
    if (event.propertyName !== 'transform') return

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }

    const destination = destinationRef.current

    if (!destination) return

    // Keep the destination permanently highlighted
    setHighlightPage(destination)

    // Clear temporary passed labels only after landing
    setPassedPages([])

    setPage(destination)

    destinationRef.current = null
  }

  const title = nav.find((x) => x[0] === page)[1]

  // Main layout
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="shrink-0 border-b-4 border-amber-500 bg-teal-900 p-3 text-teal-50 lg:border-b-0 lg:border-r-4 lg:p-4 lg:w-64">
        {/* Logo and brand */}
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

        {/* Navigation */}
        <nav className="-mx-1 overflow-x-auto px-1 pb-1 lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0">
          <div
            ref={navItemsRef}
            className="relative flex min-w-max gap-1 lg:block lg:min-w-0 lg:space-y-1"
          >
            {/* Animated yellow indicator */}
            <span
              ref={indicatorRef}
              aria-hidden="true"
              onTransitionEnd={handleIndicatorTransitionEnd}
              className="pointer-events-none absolute left-0 top-0 z-0 rounded-lg bg-amber-500 transition-[transform,width,height] duration-[710ms] ease-linear motion-reduce:transition-none"
              style={indicatorStyle}
            />

            {nav.map(([k, l]) => {
              const isSelected = highlightPage === k
              const wasPassed = passedPages.includes(k)

              return (
                <button
                  key={k}
                  data-nav-page={k}
                  onClick={() => navigate(k)}
                  className={
                    'relative z-10 shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition-colors duration-75 motion-reduce:transition-none lg:block lg:w-full ' +
                    (isSelected || wasPassed
                      ? 'font-semibold text-black'
                      : 'text-teal-50 hover:bg-teal-800')
                  }
                >
                  {l}
                </button>
              )
            })}
          </div>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="flex flex-wrap items-center gap-2 border-b bg-white px-3 py-3 sm:px-4 md:gap-3 md:px-6">
          <h2 className="mr-auto text-lg font-semibold text-teal-900">
            {title}
          </h2>

          <span className="flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs text-teal-800">
            <span className="h-2 w-2 rounded-full bg-teal-500" />
            Cloud Synced ·{' '}
            {users.filter((u) => u.status === 'active').length}{' '}
            users
          </span>

          <span className="text-sm text-slate-600">
            {me?.display_name}
          </span>

          <button
            className="text-xs text-amber-700 underline"
            onClick={() => supabase.auth.signOut()}
          >
            Log out
          </button>
        </header>

        {/* Page content */}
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
              saveRow={saveRow}
              toggleArchive={toggleArchive}
            />
          )}
        </main>
      </div>
    </div>
  )
}