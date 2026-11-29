import { Seal } from './Common';

export function Certificate({ r }) {
  // Parse record_date (YYYY-MM-DD) into Day (with ordinal suffix), Month, and 2-digit Year
  const parseDateParts = (dateStr) => {
    if (!dateStr) return { day: '____', ordinal: 'th', month: '____________', yearShort: '____' };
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

  return (
    <div className="print-area mx-auto flex min-h-[10.5in] w-full max-w-[8.5in] flex-col justify-between bg-white px-12 py-10 font-serif text-black print:m-0 print:min-h-[10in] print:max-w-none print:px-10 print:py-6">
      <div>
        {/* Dual-Seal Official Header */}
        <header className="flex items-center justify-between gap-4">
          {/* Left Seal: Barangay Mahay */}
          <div className="flex w-24 justify-center">
            {r.barangay_seal ? (
              <img
                src={r.barangay_seal}
                alt="Barangay Mahay Official Seal"
                className="h-20 w-20 object-contain"
              />
            ) : (
              <Seal size={80} />
            )}
          </div>

          {/* Center Letterhead Text */}
          <div className="flex-1 text-center leading-snug">
            <p className="text-sm font-medium text-slate-900">
              Republic of the Philippines
            </p>
            <h1 className="text-base font-extrabold uppercase tracking-wide text-black">
              OFFICE OF THE PUNONG BARANGAY
            </h1>
            <p className="text-sm font-medium text-slate-900">
              Barangay Mahay, Butuan City
            </p>
          </div>

          {/* Right Seal: City of Butuan */}
          <div className="flex w-24 justify-center">
            {r.city_seal ? (
              <img
                src={r.city_seal}
                alt="City of Butuan Official Seal"
                className="h-20 w-20 object-contain"
              />
            ) : (
              <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-teal-800 p-1 text-center text-[9px] font-bold uppercase leading-tight text-teal-900">
                <span>City of</span>
                <span>Butuan</span>
                <span className="mt-0.5 text-[7px] font-normal">Official Seal</span>
              </div>
            )}
          </div>
        </header>

        {/* Horizontal Divider Rule */}
        <div className="mt-4 w-full border-b-2 border-slate-800" />

        {/* Document Title */}
        <div className="my-10 text-center">
          <h2 className="font-sans text-2xl font-black uppercase tracking-wider text-black">
            {r.type || 'CERTIFICATE OF INDIGENCY'}
          </h2>
        </div>

        {/* Salutation */}
        <p className="mb-6 text-left text-[15px] font-semibold uppercase tracking-wide text-black">
          TO WHOM IT MAY CONCERN:
        </p>

        {/* Body Paragraphs Matching Exact Barangay Mahay Wording */}
        <div className="space-y-6 text-justify text-[15px] leading-8 text-black">
          <p className="indent-12">
            This is to certify that{' '}
            <span className="inline-block min-w-[230px] border-b border-black px-2 text-center font-bold uppercase">
              {r.resident_name || ''}
            </span>
            ,{' '}
            <span className="inline-block min-w-[40px] border-b border-black px-1 text-center font-semibold">
              {r.age || ''}
            </span>{' '}
            years of age,{' '}
            <span className="font-normal">
              {r.civil_status || 'married/widow/single/live-in'}
            </span>{' '}
            and a resident of Purok-
            <span className="inline-block min-w-[36px] border-b border-black px-1 text-center font-semibold">
              {r.purok || ''}
            </span>{' '}
            Barangay Mahay, Butuan City.
          </p>

          {isIndigency ? (
            <p className="indent-12">
              This certifies further that{' '}
              <span className="inline-block min-w-[240px] border-b border-black px-2 text-center font-bold uppercase">
                {r.resident_name || ''}
              </span>{' '}
              belongs to indigent family in the community and very qualified to
              avail any government services/assistance.
            </p>
          ) : (
            <p className="indent-12">
              This certifies further that{' '}
              <span className="inline-block min-w-[240px] border-b border-black px-2 text-center font-bold uppercase">
                {r.resident_name || ''}
              </span>{' '}
              is known to be of good moral character and a law-abiding citizen
              with no derogatory record on file in this barangay.
            </p>
          )}

          <p className="indent-12">
            This certification is being issued upon the request of interested
            party for{' '}
            {r.purpose ? (
              <span className="border-b border-black px-1 font-bold">
                {r.purpose}
              </span>
            ) : (
              <span>whatever legal purpose/s it may serve best.</span>
            )}
          </p>

          <p className="indent-12">
            Done this{' '}
            <span className="inline-block min-w-[44px] border-b border-black px-1 text-center font-semibold">
              {day}
            </span>
            <sup className="text-xs">{ordinal}</sup> day of{' '}
            <span className="inline-block min-w-[130px] border-b border-black px-2 text-center font-semibold">
              {month}
            </span>
            , 20
            <span className="inline-block min-w-[32px] border-b border-black px-1 text-center font-semibold">
              {yearShort}
            </span>{' '}
            at Barangay Mahay, Butuan City.
          </p>
        </div>

        {/* Signatory Block */}
        <section className="mt-16 flex justify-end pr-6">
          <div className="w-64 text-center">
            <p className="font-sans text-[15px] font-extrabold uppercase tracking-wide text-black">
              MARILYN C. BURDEOS
            </p>
            <p className="text-sm font-medium text-slate-900">Punong Barangay</p>
          </div>
        </section>
      </div>

      {/* Bottom Branding & Control Footer */}
      <footer className="mt-12 flex items-end justify-between pt-4">
        {/* Bottom-Left: BUTUAN ON Logo/Wordmark */}
        <div className="select-none">
          {r.butuan_on_logo ? (
            <img
              src={r.butuan_on_logo}
              alt="Butuan ON - A City Ascending!"
              className="h-10 object-contain"
            />
          ) : (
            <div className="font-sans leading-none">
              <div className="flex items-center gap-0.5 text-2xl font-black italic tracking-tight">
                <span className="text-sky-700">BUTUAN</span>
                <span className="text-lime-600">ON</span>
              </div>
              <p className="text-[10px] font-bold italic tracking-wider text-sky-800">
                A City Ascending!
              </p>
            </div>
          )}
        </div>

        {/* Bottom-Right: Discrete System Control No. */}
        {r.code && (
          <p className="font-sans text-[11px] text-slate-500">
            Control No.: <span className="font-semibold text-slate-700">{r.code}</span>
          </p>
        )}
      </footer>
    </div>
  );
}