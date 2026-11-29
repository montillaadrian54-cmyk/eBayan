import { Seal } from './Common'

/**
 * Calculates a person's age in full years as of a specific issue date (or today).
 *
 * @param {string} birthDate - ISO date string (YYYY-MM-DD)
 * @param {string} [issueDate] - Reference date string (YYYY-MM-DD); defaults to current date
 * @returns {number|string} Computed age in years, or empty string if dates are missing/invalid
 */
const getAge = (birthDate, issueDate) => {
  if (!birthDate) return ''

  // Append midnight timestamp to avoid UTC-to-local timezone date shifts
  const birth = new Date(`${birthDate}T00:00:00`)
  const asOf = issueDate ? new Date(`${issueDate}T00:00:00`) : new Date()

  if (Number.isNaN(birth.getTime()) || Number.isNaN(asOf.getTime())) return ''

  let age = asOf.getFullYear() - birth.getFullYear()

  // Check whether the birthday has already occurred in the reference year
  const birthdayHasPassed =
    asOf.getMonth() > birth.getMonth() ||
    (asOf.getMonth() === birth.getMonth() &&
      asOf.getDate() >= birth.getDate())

  if (!birthdayHasPassed) age--

  return age >= 0 ? age : ''
}

/**
 * Printable Official Barangay Certificate Component
 * Dynamically renders five official certificate templates for Barangay Mahay, Butuan City:
 * 1. Barangay Certification (First Time Jobseekers Assistance Act — R.A. 11261)
 * 2. Barangay Clearance
 * 3. Certificate of Indigency
 * 4. Certificate of Good Moral Character
 * 5. Certification of Residency (Default fallback)
 *
 * @param {Object} props
 * @param {Object} props.r - Certificate record payload (type, record_date, resident_name, purpose, code, etc.)
 * @param {Array}  [props.residents=[]] - Master list of residents used to auto-fill age, purok, and full name
 */
export function Certificate({ r, residents = [] }) {
  /**
   * Breaks a YYYY-MM-DD date string into formatted parts for legal document phrasing
   * (e.g., "15th day of November, 2026"). Falls back to blank underlines if missing.
   */
  const parseDateParts = (dateStr) => {
    const emptyParts = {
      day: '____',
      ordinal: 'th',
      month: '____________',
      yearShort: '____',
      yearFull: '20____',
    }

    if (!dateStr) return emptyParts

    const date = new Date(dateStr + 'T00:00:00')
    if (isNaN(date.getTime())) return emptyParts

    const d = date.getDate()

    // Determine English ordinal suffix (1st, 2nd, 3rd, 4th... handling 11th/12th/13th exceptions)
    const ordinal =
      d % 10 === 1 && d !== 11
        ? 'st'
        : d % 10 === 2 && d !== 12
          ? 'nd'
          : d % 10 === 3 && d !== 13
            ? 'rd'
            : 'th'

    const month = date.toLocaleDateString('en-US', { month: 'long' })
    const yearFull = String(date.getFullYear())
    const yearShort = yearFull.slice(-2) // Last 2 digits (e.g., "26" for "2026")

    return { day: d, ordinal, month, yearShort, yearFull }
  }

  // Extract formatted issuance date parts
  const { day, ordinal, month, yearShort, yearFull } = parseDateParts(
    r.record_date
  )

  // Normalize document type string for template matching
  const docType = (r.type || 'CERTIFICATE OF INDIGENCY').toUpperCase()

  // ============================================================================
  // RESIDENT PROFILE LOOKUP
  // ============================================================================
  // Match resident by explicit foreign key first; fallback to exact full_name match
  // (only if unique to avoid collisions with identical names)
  const resident =
    residents.find(
      (item) => String(item.id) === String(r.related_resident_id)
    ) ||
    (() => {
      const matches = residents.filter(
        (item) =>
          String(item.full_name || '').trim().toLowerCase() ===
          String(r.resident_name || '').trim().toLowerCase()
      )
      return matches.length === 1 ? matches[0] : null
    })()

  // Resolve display name, computed age, and purok with graceful fallbacks
  const residentName =
    resident?.full_name ||
    [resident?.first_name, resident?.middle_name, resident?.last_name]
      .filter(Boolean)
      .join(' ') ||
    r.resident_name

  const residentAge = resident ? getAge(resident.birth_date, r.record_date) : ''
  const residentPurok = resident?.purok || ''

  // ============================================================================
  // TEMPLATE FLAGS & HEADING RESOLUTION
  // ============================================================================
  const isIndigency = docType.includes('INDIGENCY')
  const isClearance = docType.includes('CLEARANCE')
  const isGoodMoral = docType.includes('GOOD MORAL') || docType.includes('MORAL')
  const isFirstTimeJobseeker =
    docType.includes('JOBSEEKER') ||
    docType.includes('JOB SEEKER') ||
    docType.includes('FIRST TIME') ||
    docType.includes('11261')

  // Map document flags to exact official header titles
  const displayTitle = isClearance
    ? 'BARANGAY CLEARANCE'
    : isIndigency
      ? 'CERTIFICATE OF INDIGENCY'
      : isGoodMoral
        ? 'CERTIFICATE OF GOOD MORAL CHARACTER'
        : isFirstTimeJobseeker
          ? 'BARANGAY CERTIFICATION'
          : r.type || 'CERTIFICATION OF RESIDENCY'

  /**
   * Inline underlined placeholder component for fill-in-the-blank document fields.
   * Renders padded value if present, or non-breaking spaces to preserve blank lines when printed empty.
   */
  const Blank = ({
    value,
    fallback = '\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0',
    bold = true,
    upper = false,
  }) => (
    <span
      className={`underline decoration-black decoration-1 underline-offset-4 ${
        bold ? 'font-bold' : 'font-semibold'
      } ${upper ? 'uppercase' : ''}`}
    >
      {value ? `\u00A0${value}\u00A0` : fallback}
    </span>
  )

  return (
    // Letter-sized (8.5in x 10.5in) print container with print-specific margin overrides
    <div className="print-area mx-auto flex min-h-[10.5in] w-full max-w-[8.5in] flex-col justify-between bg-white px-14 py-10 font-serif text-black print:m-0 print:min-h-[10in] print:max-w-none print:px-10 print:py-6">
      <div>
        {/* ====================================================================
            OFFICIAL LETTERHEAD
            ==================================================================== */}
        <header className="flex flex-col items-center text-center">
          <Seal size={76} />
          <p className="mt-3 text-sm font-medium text-slate-900">
            Republic of the Philippines
          </p>
          <h1 className="mt-0.5 text-base font-extrabold uppercase tracking-wide text-black">
            OFFICE OF THE PUNONG BARANGAY
          </h1>
          <p className="text-sm font-medium text-slate-900">
            {isClearance ? 'Mahay, Butuan City' : 'Barangay Mahay, Butuan City'}
          </p>

          <div className="mt-4 w-full border-b-2 border-black" />
        </header>

        {/* ====================================================================
            DOCUMENT TITLE & SUBTITLE
            ==================================================================== */}
        <div className={`${isFirstTimeJobseeker ? 'my-7' : 'my-9'} text-center`}>
          <h2 className="font-sans text-2xl font-black uppercase tracking-wider text-black">
            {displayTitle}
          </h2>
          {isFirstTimeJobseeker && (
            <p className="mt-1 font-sans text-xs font-bold uppercase tracking-wide text-slate-800">
              (First Time Jobseekers Assistance Act — R.A. 11261)
            </p>
          )}
        </div>

        {/* Standard Formal Salutation */}
        <p className="mb-6 text-left text-[15px] font-bold uppercase tracking-wide text-black">
          TO WHOM IT MAY CONCERN:
        </p>

        {/* ====================================================================
            TEMPLATE 1: FIRST TIME JOBSEEKER (R.A. 11261)
            ==================================================================== */}
        {isFirstTimeJobseeker && (
          <div className="space-y-6 text-justify text-[15px] leading-8 text-black">
            <p className="indent-12">
              This is to certify that{' '}
              <Blank
                value={residentName}
                fallback={'\u00A0'.repeat(30)}
                upper
              />
              , <Blank value={residentAge} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              years of age,{' '}
              <span>{r.civil_status || 'single/married/widow/live-in'}</span>, a
              resident of Purok{' '}
              <Blank value={residentPurok} fallback={'\u00A0'.repeat(5)} bold={false} />{' '}
              Barangay Mahay, Butuan City for{' '}
              <Blank
                value={r.years_resided}
                fallback={'\u00A0'.repeat(12)}
                bold={false}
              />{' '}
              (years/months), is a qualified{' '}
              <span className="font-bold">FIRST TIME JOBSEEKER</span> availing
              the benefits of{' '}
              <span className="font-bold">Republic Act No. 11261</span>,
              otherwise known as the{' '}
              <span className="italic">
                First Time Jobseekers Assistance Act of 2019
              </span>
              .
            </p>

            <p className="indent-12">
              This certifies further that the holder/bearer was informed of
              his/her rights, including the duties and responsibilities accorded
              by R.A. 11261 through the{' '}
              <span className="font-bold">Oath of Undertaking</span> he/she has
              signed and executed in the presence of our Barangay Official.
            </p>

            <p className="indent-12">
              Signed this{' '}
              <Blank value={day} fallback={'\u00A0'.repeat(6)} bold={false} />
              <sup className="text-xs">{ordinal}</sup> day of{' '}
              <Blank value={month} fallback={'\u00A0'.repeat(18)} bold={false} />,{' '}
              <span className="font-semibold">{yearFull}</span> in the City of
              Butuan, Barangay Mahay.
            </p>

            {/* Statutory validity and fee exemption notice */}
            <p className="indent-12 text-[14px] italic text-slate-800">
              This certification is valid only for one (1) year from the date of
              issuance and is issued{' '}
              <span className="font-bold not-italic">FREE OF CHARGE</span>{' '}
              pursuant to R.A. 11261.
            </p>
          </div>
        )}

        {/* ====================================================================
            TEMPLATE 2: BARANGAY CLEARANCE
            ==================================================================== */}
        {isClearance && (
          <div className="space-y-6 text-justify text-[15px] leading-8 text-black">
            <p className="indent-12">
              Pursuant to paragraph C, Section 52, Article 4 of R.A. 7160 Local
              Government Code of 1991,{' '}
              <span className="font-bold">CLEARANCE</span> is hereby given to{' '}
              <Blank
                value={residentName}
                fallback={'\u00A0'.repeat(30)}
                upper
              />
              , <Blank value={residentAge} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              years of age, Filipino,{' '}
              <span>{r.civil_status || 'married/widow/live-in/single'}</span> is
              a bona fide resident of Purok{' '}
              <Blank value={residentPurok} fallback={'\u00A0'.repeat(5)} bold={false} />{' '}
              Barangay Mahay, Butuan City.
            </p>

            <p className="indent-12">
              Our barangay records showed and warranted that he/she has never
              been charged of any offense and/or crime/s involving moral
              turpitude and is known to be person of good moral character.
            </p>

            <p className="indent-12">
              He/she is further cleared from all money and/or property
              accountability due to his barangay having complied with all
              barangay ordinances, rules, and regulations, activities and other
              requirements imposed and related thereto.
            </p>

            <p className="indent-12">
              This clearance is given upon the request of Mr./Ms./Mrs.{' '}
              <Blank
                value={residentName}
                fallback={'\u00A0'.repeat(28)}
                upper
              />{' '}
              for{' '}
              {r.purpose ? (
                <Blank value={r.purpose} />
              ) : (
                <span>whatever legal purpose/s it may serve him/her best.</span>
              )}
            </p>

            <p className="indent-12">
              Given this{' '}
              <Blank value={day} fallback={'\u00A0'.repeat(6)} bold={false} />
              <sup className="text-xs">{ordinal}</sup> day of{' '}
              <Blank value={month} fallback={'\u00A0'.repeat(18)} bold={false} />,
              20
              <Blank
                value={yearShort}
                fallback={'\u00A0'.repeat(5)}
                bold={false}
              />{' '}
              at Barangay Mahay, Butuan City.
            </p>
          </div>
        )}

        {/* ====================================================================
            TEMPLATE 3: CERTIFICATE OF INDIGENCY
            ==================================================================== */}
        {isIndigency && (
          <div className="space-y-6 text-justify text-[15px] leading-8 text-black">
            <p className="indent-12">
              This is to certify that{' '}
              <Blank
                value={residentName}
                fallback={'\u00A0'.repeat(32)}
                upper
              />
              , <Blank value={residentAge} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              years of age,{' '}
              <span>{r.civil_status || 'married/widow/single/live-in'}</span> and
              a resident of Purok-
              <Blank value={residentPurok} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              Barangay Mahay, Butuan City.
            </p>

            <p className="indent-12">
              This certifies further that{' '}
              <Blank
                value={residentName}
                fallback={'\u00A0'.repeat(32)}
                upper
              />{' '}
              belongs to indigent family in the community and very qualified to
              avail any government services/assistance.
            </p>

            <p className="indent-12">
              This certification is being issued upon the request of interested
              party for{' '}
              {r.purpose ? (
                <Blank value={r.purpose} />
              ) : (
                <span>whatever legal purpose/s it may serve best.</span>
              )}
            </p>

            <p className="indent-12">
              Done this{' '}
              <Blank value={day} fallback={'\u00A0'.repeat(6)} bold={false} />
              <sup className="text-xs">{ordinal}</sup> day of{' '}
              <Blank value={month} fallback={'\u00A0'.repeat(18)} bold={false} />,
              20
              <Blank
                value={yearShort}
                fallback={'\u00A0'.repeat(5)}
                bold={false}
              />{' '}
              at Barangay Mahay, Butuan City.
            </p>
          </div>
        )}

        {/* ====================================================================
            TEMPLATE 4: CERTIFICATE OF GOOD MORAL CHARACTER
            ==================================================================== */}
        {isGoodMoral && (
          <div className="space-y-6 text-justify text-[15px] leading-8 text-black">
            <p className="indent-12">
              This is to certify that{' '}
              <Blank
                value={residentName}
                fallback={'\u00A0'.repeat(32)}
                upper
              />
              , <Blank value={residentAge} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              years of age,{' '}
              <span>{r.civil_status || 'married/widow/single/live-in'}</span>{' '}
              and a resident of Purok-
              <Blank value={residentPurok} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              Barangay Mahay, Butuan City, is personally known to the
              undersigned to be a person of{' '}
              <span className="font-bold">GOOD MORAL CHARACTER</span> and good
              standing in the community.
            </p>

            <p className="indent-12">
              This certifies further that{' '}
              <Blank
                value={residentName}
                fallback={'\u00A0'.repeat(32)}
                upper
              />{' '}
              is a peaceful, honest, and law-abiding citizen and has never been
              charged with any offense before the Lupong Tagapamayapa of this
              barangay.
            </p>

            <p className="indent-12">
              This certification is being issued upon the request of interested
              party for{' '}
              {r.purpose ? (
                <Blank value={r.purpose} />
              ) : (
                <span>whatever legal purpose/s it may serve best.</span>
              )}
            </p>

            <p className="indent-12">
              Done this{' '}
              <Blank value={day} fallback={'\u00A0'.repeat(6)} bold={false} />
              <sup className="text-xs">{ordinal}</sup> day of{' '}
              <Blank value={month} fallback={'\u00A0'.repeat(18)} bold={false} />,
              20
              <Blank
                value={yearShort}
                fallback={'\u00A0'.repeat(5)}
                bold={false}
              />{' '}
              at Barangay Mahay, Butuan City.
            </p>
          </div>
        )}

        {/* ====================================================================
            TEMPLATE 5: CERTIFICATION OF RESIDENCY (DEFAULT FALLBACK)
            ==================================================================== */}
        {!isFirstTimeJobseeker && !isClearance && !isIndigency && !isGoodMoral && (
          <div className="space-y-6 text-justify text-[15px] leading-8 text-black">
            <p className="indent-12">
              This is to certify that{' '}
              <Blank
                value={residentName}
                fallback={'\u00A0'.repeat(32)}
                upper
              />
              , <Blank value={residentAge} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              years of age,{' '}
              <span>{r.civil_status || 'married/widow/single/live-in'}</span> and
              a resident of Purok{' '}
              <Blank value={residentPurok} fallback={'\u00A0'.repeat(5)} bold={false} />{' '}
              Barangay Mahay, Butuan City.
            </p>

            <p className="indent-12">
              This certification is being issued upon the request of interested
              party{' '}
              {r.purpose ? (
                <>
                  for <Blank value={r.purpose} />.
                </>
              ) : (
                <span>for whatever legal purpose/s it may serve best.</span>
              )}
            </p>

            <p className="indent-12">
              Done this{' '}
              <Blank value={day} fallback={'\u00A0'.repeat(6)} bold={false} />
              <sup className="text-xs">{ordinal}</sup> day of{' '}
              <Blank value={month} fallback={'\u00A0'.repeat(18)} bold={false} />,
              20
              <Blank
                value={yearShort}
                fallback={'\u00A0'.repeat(5)}
                bold={false}
              />{' '}
              at Barangay Mahay, Butuan City.
            </p>
          </div>
        )}

        {/* ====================================================================
            SIGNATORY BLOCK
            ==================================================================== */}
        <section className="mt-14 flex items-end justify-between">
          {/* Left Signatory: Required witness signature only for R.A. 11261 Oath of Undertaking */}
          {isFirstTimeJobseeker ? (
            <div className="w-60 text-left">
              <p className="mb-6 text-xs italic text-slate-700">Witnessed by:</p>
              <div className="border-b border-black pb-0.5 font-sans text-xs font-bold text-black">
                {r.witness_name || '\u00A0'}
              </div>
              <p className="mt-1 text-xs font-medium text-slate-800">
                Barangay Secretary / Authorized Official
              </p>
            </div>
          ) : (
            <div />
          )}

          {/* Right Signatory: Punong Barangay */}
          <div className="w-64 pr-6 text-center">
            <p className="font-sans text-[15px] font-bold tracking-wide text-black">
              <span
                style={{
                  textTransform: 'none',
                  borderBottom: '1.5px solid #000000',
                  paddingBottom: '2px',
                  display: 'inline-block',
                }}
              >
                {isClearance ? 'Hon. Marilyn C. Burdeos' : 'Marilyn C. Burdeos'}
              </span>
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              Punong Barangay
            </p>
          </div>
        </section>
      </div>

      {/* ====================================================================
          BOTTOM BRANDING & CONTROL NUMBER FOOTER
          ==================================================================== */}
      <footer className="mt-8 flex items-end justify-between pt-2">
        <img
          src="/butuan-on.webp"
          alt="Butuan ON - A City Ascending!"
          className="-my-5"
          style={{
            height: '140px',
            width: 'auto',
            objectFit: 'contain',
            display: 'block',
          }}
        />

        {r.code && (
          <p className="font-sans text-[11px] text-slate-500">
            Control No.:{' '}
            <span className="font-semibold text-slate-700">{r.code}</span>
          </p>
        )}
      </footer>
    </div>
  )
}