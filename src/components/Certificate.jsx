import { Seal } from './Common';

export function Certificate({ r }) {
  const parseDateParts = (dateStr) => {
    if (!dateStr) {
      return { day: '____', ordinal: 'th', month: '____________', yearShort: '____' };
    }
    const date = new Date(dateStr + 'T00:00:00');
    if (isNaN(date.getTime())) {
      return { day: '____', ordinal: 'th', month: '____________', yearShort: '____' };
    }
    const d = date.getDate();
    const ordinal =
      d % 10 === 1 && d !== 11
        ? 'st'
        : d % 10 === 2 && d !== 12
        ? 'nd'
        : d % 10 === 3 && d !== 13
        ? 'rd'
        : 'th';
    const month = date.toLocaleDateString('en-US', { month: 'long' });
    const yearShort = String(date.getFullYear()).slice(-2);
    return { day: d, ordinal, month, yearShort };
  };

  const { day, ordinal, month, yearShort } = parseDateParts(r.record_date);
  const docType = (r.type || 'CERTIFICATE OF INDIGENCY').toUpperCase();

  const isIndigency = docType.includes('INDIGENCY');
  const isClearance = docType.includes('CLEARANCE');
  const isGoodMoral = docType.includes('GOOD MORAL') || docType.includes('MORAL');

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
  );

  // Display exact title per official template
  const displayTitle = isClearance
    ? 'BARANGAY CLEARANCE'
    : isIndigency
    ? 'CERTIFICATE OF INDIGENCY'
    : isGoodMoral
    ? 'CERTIFICATE OF GOOD MORAL CHARACTER'
    : r.type || 'CERTIFICATION OF RESIDENCY';

  return (
    <div className="print-area mx-auto flex min-h-[10.5in] w-full max-w-[8.5in] flex-col justify-between bg-white px-14 py-10 font-serif text-black print:m-0 print:min-h-[10in] print:max-w-none print:px-10 print:py-6">
      <div>
        {/* Official Header */}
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

        {/* Document Title */}
        <div className="my-9 text-center">
          <h2 className="font-sans text-2xl font-black uppercase tracking-wider text-black">
            {displayTitle}
          </h2>
        </div>

        {/* Salutation */}
        <p className="mb-6 text-left text-[15px] font-bold uppercase tracking-wide text-black">
          TO WHOM IT MAY CONCERN:
        </p>

        {/* ============================================================
            1. BARANGAY CLEARANCE (Matches official Barangay Mahay Clearance)
           ============================================================ */}
        {isClearance && (
          <div className="space-y-6 text-justify text-[15px] leading-8 text-black">
            <p className="indent-12">
              Pursuant to paragraph C, Section 52, Article 4 of R.A. 7160 Local
              Government Code of 1991,{' '}
              <span className="font-bold">CLEARANCE</span> is hereby given to{' '}
              <Blank
                value={r.resident_name}
                fallback={'\u00A0'.repeat(30)}
                upper
              />
              , <Blank value={r.age} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              years of age, Filipino,{' '}
              <span>{r.civil_status || 'married/widow/live-in/single'}</span> is
              a bona fide resident of Purok{' '}
              <Blank value={r.purok} fallback={'\u00A0'.repeat(5)} bold={false} />{' '}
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
                value={r.resident_name}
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

        {/* ============================================================
            2. CERTIFICATE OF INDIGENCY
           ============================================================ */}
        {isIndigency && (
          <div className="space-y-6 text-justify text-[15px] leading-8 text-black">
            <p className="indent-12">
              This is to certify that{' '}
              <Blank
                value={r.resident_name}
                fallback={'\u00A0'.repeat(32)}
                upper
              />
              , <Blank value={r.age} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              years of age,{' '}
              <span>{r.civil_status || 'married/widow/single/live-in'}</span> and
              a resident of Purok-
              <Blank value={r.purok} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              Barangay Mahay, Butuan City.
            </p>

            <p className="indent-12">
              This certifies further that{' '}
              <Blank
                value={r.resident_name}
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

        {/* ============================================================
            3. CERTIFICATE OF GOOD MORAL CHARACTER
           ============================================================ */}
        {isGoodMoral && (
          <div className="space-y-6 text-justify text-[15px] leading-8 text-black">
            <p className="indent-12">
              This is to certify that{' '}
              <Blank
                value={r.resident_name}
                fallback={'\u00A0'.repeat(32)}
                upper
              />
              , <Blank value={r.age} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              years of age,{' '}
              <span>{r.civil_status || 'married/widow/single/live-in'}</span>{' '}
              and a resident of Purok-
              <Blank value={r.purok} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              Barangay Mahay, Butuan City, is personally known to be a person of{' '}
              <span className="font-bold">GOOD MORAL CHARACTER</span> and good
              standing in the community.
            </p>

            <p className="indent-12">
              This certifies further that{' '}
              <Blank
                value={r.resident_name}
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

        {/* ============================================================
            4. CERTIFICATION OF RESIDENCY (Matches official Barangay Mahay Residency)
           ============================================================ */}
        {!isClearance && !isIndigency && !isGoodMoral && (
          <div className="space-y-6 text-justify text-[15px] leading-8 text-black">
            <p className="indent-12">
              This is to certify that{' '}
              <Blank
                value={r.resident_name}
                fallback={'\u00A0'.repeat(32)}
                upper
              />
              , <Blank value={r.age} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              years of age,{' '}
              <span>{r.civil_status || 'married/widow/single/live-in'}</span> and
              a resident of Purok{' '}
              <Blank value={r.purok} fallback={'\u00A0'.repeat(5)} bold={false} />{' '}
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

        {/* Signatory Block */}
        <section className="mt-16 flex justify-end pr-6">
          <div className="w-64 text-center">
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

      {/* Bottom Branding & Control Footer */}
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
  );
}