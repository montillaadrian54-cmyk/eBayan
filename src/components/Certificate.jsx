import { Seal } from './Common';

export function Certificate({ r }) {
  // Format YYYY-MM-DD into a formal date (e.g., "November 22, 2026")
  const formattedDate = r.record_date
    ? new Date(r.record_date + 'T00:00:00').toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  return (
    <div className="print-area mx-auto w-full max-w-[8.5in] bg-white px-8 py-6 text-slate-900 print:m-0 print:max-w-none print:px-10 print:py-4">
      {/* Official Letterhead Header */}
      <header className="flex flex-col items-center text-center">
        <Seal size={72} />
        <p className="mt-3 text-xs font-medium uppercase tracking-widest text-slate-600">
          Republic of the Philippines
        </p>
        <p className="text-xs font-medium text-slate-600">City of Butuan</p>
        <h1 className="mt-1 text-lg font-extrabold uppercase tracking-wider text-slate-900">
          BARANGAY MAHAY
        </h1>
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-900">
          Office of the Punong Barangay
        </p>

        {/* Clean double-line letterhead rule (renders reliably in print) */}
        <div className="mt-4 w-full border-b-2 border-teal-900" />
        <div className="mt-0.5 w-full border-b border-amber-600" />
      </header>

      {/* Document Title */}
      <div className="my-10 text-center">
        <h2 className="text-2xl font-extrabold uppercase tracking-[0.18em] text-slate-900 underline decoration-teal-800 decoration-2 underline-offset-8">
          {r.type}
        </h2>
      </div>

      {/* Body Content */}
      <main className="space-y-6 text-justify text-[15px] leading-8 text-slate-800">
        <p className="font-bold uppercase tracking-wide text-slate-900">
          TO WHOM IT MAY CONCERN:
        </p>

        <p className="indent-12">
          This is to certify that{' '}
          <span className="font-bold uppercase text-slate-950 underline decoration-slate-500 underline-offset-4">
            {r.resident_name}
          </span>
          , of legal age, is a bona fide resident of Barangay Mahay, Butuan
          City, and is personally known to be of good moral character and a
          law-abiding citizen in this community.
        </p>

        <p className="indent-12">
          This certification is hereby issued upon the request of the
          above-named person for{' '}
          <span className="font-bold text-slate-950">
            {r.purpose || 'whatever legal purpose it may serve'}
          </span>
          .
        </p>

        <p className="indent-12">
          Issued this{' '}
          <span className="font-semibold text-slate-950">
            {formattedDate || r.record_date}
          </span>{' '}
          at the Office of the Punong Barangay, Barangay Mahay, Butuan City,
          Philippines.
        </p>
      </main>

      {/* Signatory Block */}
      <section className="mt-16 flex justify-end">
        <div className="w-64 text-center">
          <p className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
            HON. MARILYN C. BURDEOS
          </p>
          <div className="mt-1 border-t border-slate-800 pt-1 text-xs font-semibold uppercase tracking-wider text-slate-700">
            Punong Barangay
          </div>
        </div>
      </section>

      {/* Footer / Document Control & Verification Details */}
      <footer className="mt-20 border-t border-slate-300 pt-4 text-xs text-slate-600">
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <p>
              <span className="font-semibold text-slate-800">Control No.:</span>{' '}
              {r.code}
            </p>
            {r.purok_clearance && (
              <p>
                <span className="font-semibold text-slate-800">
                  Purok Clearance No.:
                </span>{' '}
                {r.purok_clearance}
              </p>
            )}
            {r.or_number && (
              <p>
                <span className="font-semibold text-slate-800">O.R. No.:</span>{' '}
                {r.or_number}
              </p>
            )}
          </div>

          <p className="italic text-slate-500">
            Not valid without the official dry seal of Barangay Mahay.
          </p>
        </div>
      </footer>
    </div>
  );
}