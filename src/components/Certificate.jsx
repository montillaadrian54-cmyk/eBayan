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
  const isIndigency = (r.type || '').toUpperCase().includes('INDIGENCY');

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

  return (
    <div className="print-area mx-auto flex min-h-[10.5in] w-full max-w-[8.5in] flex-col justify-between bg-white px-14 py-10 font-serif text-black print:m-0 print:min-h-[10in] print:max-w-none print:px-10 print:py-6">
      <div>
        {/* Clean Centered Official Header */}
        <header className="flex flex-col items-center text-center">
          <Seal size={76} />
          <p className="mt-3 text-sm font-medium text-slate-900">
            Republic of the Philippines
          </p>
          <h1 className="mt-0.5 text-base font-extrabold uppercase tracking-wide text-black">
            OFFICE OF THE PUNONG BARANGAY
          </h1>
          <p className="text-sm font-medium text-slate-900">
            Barangay Mahay, Butuan City
          </p>

          <div className="mt-4 w-full border-b-2 border-black" />
        </header>

        {/* Document Title */}
        <div className="my-10 text-center">
          <h2 className="font-sans text-2xl font-black uppercase tracking-wider text-black">
            {r.type || 'CERTIFICATE OF INDIGENCY'}
          </h2>
        </div>

        {/* Salutation */}
        <p className="mb-6 text-left text-[15px] font-bold uppercase tracking-wide text-black">
          TO WHOM IT MAY CONCERN:
        </p>

        {/* Body Paragraphs */}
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

          {isIndigency ? (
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
          ) : (
            <p className="indent-12">
              This certifies further that{' '}
              <Blank
                value={r.resident_name}
                fallback={'\u00A0'.repeat(32)}
                upper
              />{' '}
              is known to be of good moral character and a law-abiding citizen
              with no derogatory record on file in this barangay.
            </p>
          )}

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
                Marilyn C. Burdeos
              </span>
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              Punong Barangay
            </p>
          </div>
        </section>
      </div>

      {/* Bottom Branding & Control Footer */}
      <footer className="mt-12 flex items-end justify-between pt-4">
        <div className="select-none font-sans leading-none">
          <div className="flex items-center gap-0.5 text-2xl font-black italic tracking-tight">
            <span className="text-sky-700">BUTUAN</span>
            <span className="text-lime-600">ON</span>
          </div>
          <p className="text-[10px] font-bold italic tracking-wider text-sky-800">
            A City Ascending!
          </p>
        </div>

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