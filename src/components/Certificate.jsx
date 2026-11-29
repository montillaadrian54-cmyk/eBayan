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
  const isResidency = docType.includes('RESIDENCY');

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
            Barangay Mahay, Butuan City
          </p>

          <div className="mt-4 w-full border-b-2 border-black" />
        </header>

        {/* Document Title */}
        <div className={`${isClearance ? 'my-6' : 'my-9'} text-center`}>
          <h2 className="font-sans text-2xl font-black uppercase tracking-wider text-black">
            {r.type || 'CERTIFICATE OF INDIGENCY'}
          </h2>
        </div>

        {/* Salutation */}
        <p className="mb-5 text-left text-[15px] font-bold uppercase tracking-wide text-black">
          TO WHOM IT MAY CONCERN:
        </p>

        {/* ============================================================
            1. CERTIFICATE OF INDIGENCY FORMAT
           ============================================================ */}
        {isIndigency && (
          <div className="space-y-6 text-justify text-[15px] leading-8 text-black">
            <p className="indent-12">
              This is to certify that{' '}
              <Blank value={r.resident_name} fallback={'\u00A0'.repeat(32)} upper />
              , <Blank value={r.age} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              years of age,{' '}
              <span>{r.civil_status || 'married/widow/single/live-in'}</span> and
              a resident of Purok-
              <Blank value={r.purok} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              Barangay Mahay, Butuan City.
            </p>

            <p className="indent-12">
              This certifies further that{' '}
              <Blank value={r.resident_name} fallback={'\u00A0'.repeat(32)} upper />{' '}
              belongs to an indigent family in the community and is qualified to
              avail of government financial, medical, educational, or social
              assistance.
            </p>

            <p className="indent-12">
              This certification is being issued upon the request of the
              interested party for{' '}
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
              <Blank value={yearShort} fallback={'\u00A0'.repeat(5)} bold={false} />{' '}
              at Barangay Mahay, Butuan City.
            </p>
          </div>
        )}

        {/* ============================================================
            2. BARANGAY CLEARANCE FORMAT (With Photo, Thumbmark & OR Details)
           ============================================================ */}
        {isClearance && (
          <>
            <div className="space-y-5 text-justify text-[15px] leading-7 text-black">
              <p className="indent-12">
                This is to certify that{' '}
                <Blank value={r.resident_name} fallback={'\u00A0'.repeat(32)} upper />
                , <Blank value={r.age} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
                years of age,{' '}
                <span>{r.civil_status || 'single/married/widow'}</span>, Filipino
                citizen, is a bona fide resident of Purok-
                <Blank value={r.purok} fallback={'\u00A0'.repeat(6)} bold={false} />
                , Barangay Mahay, Butuan City.
              </p>

              <p className="indent-12">
                This certifies further that based on the records of this office,
                the above-named person is known to be of good moral character,
                law-abiding, and has{' '}
                <span className="font-bold">NO DEROGATORY RECORD</span> or
                pending case filed against him/her in this Barangay as of this
                date.
              </p>

              <p className="indent-12">
                This clearance is issued upon the request of the subject person
                for{' '}
                {r.purpose ? (
                  <Blank value={r.purpose} />
                ) : (
                  <span>employment / identification / legal purposes.</span>
                )}
              </p>

              <p className="indent-12">
                Issued this{' '}
                <Blank value={day} fallback={'\u00A0'.repeat(6)} bold={false} />
                <sup className="text-xs">{ordinal}</sup> day of{' '}
                <Blank value={month} fallback={'\u00A0'.repeat(18)} bold={false} />,
                20
                <Blank value={yearShort} fallback={'\u00A0'.repeat(5)} bold={false} />{' '}
                at Barangay Mahay, Butuan City.
              </p>
            </div>

            {/* Applicant Verification Boxes (Photo, Thumbmark, Applicant Signature) */}
            <div className="mt-8 flex items-end justify-between gap-4">
              <div className="flex gap-4">
                <div className="flex h-24 w-24 items-center justify-center border border-black text-center font-sans text-[10px] text-slate-600">
                  2x2 ID
                  <br />
                  PHOTO
                </div>
                <div className="flex h-24 w-24 items-end justify-center border border-black pb-1.5 text-center font-sans text-[10px] text-slate-600">
                  Right Thumbmark
                </div>
              </div>

              <div className="w-56 text-center">
                <div className="border-b border-black pb-1 font-sans text-xs font-bold uppercase">
                  {r.resident_name || '\u00A0'}
                </div>
                <p className="mt-1 font-sans text-xs text-slate-800">
                  Signature of Applicant
                </p>
              </div>
            </div>
          </>
        )}

        {/* ============================================================
            3. CERTIFICATE OF GOOD MORAL CHARACTER FORMAT
           ============================================================ */}
        {isGoodMoral && (
          <div className="space-y-6 text-justify text-[15px] leading-8 text-black">
            <p className="indent-12">
              This is to certify that{' '}
              <Blank value={r.resident_name} fallback={'\u00A0'.repeat(32)} upper />
              , <Blank value={r.age} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              years of age,{' '}
              <span>{r.civil_status || 'single/married/widow'}</span>, and a
              resident of Purok-
              <Blank value={r.purok} fallback={'\u00A0'.repeat(6)} bold={false} />
              , Barangay Mahay, Butuan City, is personally known to the
              undersigned to be a person of{' '}
              <span className="font-bold">GOOD MORAL CHARACTER</span> and good
              standing in the community.
            </p>

            <p className="indent-12">
              This certifies further that{' '}
              <Blank value={r.resident_name} fallback={'\u00A0'.repeat(32)} upper />{' '}
              is a peaceful, honest, and law-abiding citizen and has never been
              involved in any unlawful activity nor charged with any offense
              before the Lupong Tagapamayapa of this Barangay.
            </p>

            <p className="indent-12">
              This certification is issued upon the request of the above-named
              person for{' '}
              {r.purpose ? (
                <Blank value={r.purpose} />
              ) : (
                <span>scholarship / employment / school requirement.</span>
              )}
            </p>

            <p className="indent-12">
              Given this{' '}
              <Blank value={day} fallback={'\u00A0'.repeat(6)} bold={false} />
              <sup className="text-xs">{ordinal}</sup> day of{' '}
              <Blank value={month} fallback={'\u00A0'.repeat(18)} bold={false} />,
              20
              <Blank value={yearShort} fallback={'\u00A0'.repeat(5)} bold={false} />{' '}
              at Barangay Mahay, Butuan City.
            </p>
          </div>
        )}

        {/* ============================================================
            4. CERTIFICATE OF RESIDENCY FORMAT (Default Fallback)
           ============================================================ */}
        {!isIndigency && !isClearance && !isGoodMoral && (
          <div className="space-y-6 text-justify text-[15px] leading-8 text-black">
            <p className="indent-12">
              This is to certify that{' '}
              <Blank value={r.resident_name} fallback={'\u00A0'.repeat(32)} upper />
              , <Blank value={r.age} fallback={'\u00A0'.repeat(6)} bold={false} />{' '}
              years of age,{' '}
              <span>{r.civil_status || 'single/married/widow'}</span>, Filipino
              citizen, is a permanent and bona fide resident of Purok-
              <Blank value={r.purok} fallback={'\u00A0'.repeat(6)} bold={false} />
              , Barangay Mahay, Butuan City.
            </p>

            <p className="indent-12">
              Based on the Registry of Barangay Inhabitants (RBI) of this
              office, the above-named person has been continuously residing at
              the aforementioned address{' '}
              {r.years_resided ? (
                <>
                  for <Blank value={r.years_resided} bold={false} /> years now
                </>
              ) : (
                <span>and is recognized as a legitimate household member thereof</span>
              )}
              .
            </p>

            <p className="indent-12">
              This Certification of Residency is issued upon the request of the
              interested party for{' '}
              {r.purpose ? (
                <Blank value={r.purpose} />
              ) : (
                <span>proof of address / enrollment / postal / legal purposes.</span>
              )}
            </p>

            <p className="indent-12">
              Done this{' '}
              <Blank value={day} fallback={'\u00A0'.repeat(6)} bold={false} />
              <sup className="text-xs">{ordinal}</sup> day of{' '}
              <Blank value={month} fallback={'\u00A0'.repeat(18)} bold={false} />,
              20
              <Blank value={yearShort} fallback={'\u00A0'.repeat(5)} bold={false} />{' '}
              at Barangay Mahay, Butuan City.
            </p>
          </div>
        )}

        {/* Signatory & Official Receipt Section */}
        <section
          className={`${
            isClearance ? 'mt-8' : 'mt-14'
          } flex items-end justify-between`}
        >
          {/* Official Receipt / CTC Metadata (Shown for Clearance & Paid Docs) */}
          <div className="font-sans text-[11px] leading-5 text-slate-800">
            {isClearance && (
              <>
                <p>
                  CTC / Cedula No.:{' '}
                  <span className="font-semibold">
                    {r.ctc_no || '______________'}
                  </span>
                </p>
                <p>
                  O.R. No.:{' '}
                  <span className="font-semibold">
                    {r.or_no || '______________'}
                  </span>
                </p>
                <p>
                  Amount Paid:{' '}
                  <span className="font-semibold">
                    {r.amount_paid || '₱115.00'}
                  </span>
                </p>
              </>
            )}
            {isIndigency && (
              <p className="italic text-slate-600">
                * Exempt from documentary stamp and clearance fees.
              </p>
            )}
          </div>

          {/* Punong Barangay Signature */}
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