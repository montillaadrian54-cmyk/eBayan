import { useState } from 'react'
import { MODULES } from '../modules'
import { inp, b, pri, gh, peso, cell, TAG } from '../ui'
import { Modal } from './Common'
import { Form } from './form'
import { Certificate } from './Certificate'

const getNextCertificateSequence = (rows) => {
  const year = new Date().getFullYear();
  const pattern = new RegExp(`^CERT-${year}-(\\d+)$`, 'i');

  return rows.reduce((highest, row) => {
    const code = String(
      row.code ?? row.control_number ?? row.certificate_code ?? ''
    ).trim();
    const match = code.match(pattern);

    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0) + 1;
};

const formatCertificateCode = (sequence) => {
  const year = new Date().getFullYear();
  return `CERT-${year}-${String(sequence).padStart(4, '0')}`;
};

const parseCSV = (text) => {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  text = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (char === '"') {
      if (quoted && text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (char === ',' && !quoted) {
      row.push(field.trim());
      field = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(field.trim());

      if (row.some((value) => value !== '')) rows.push(row);

      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  if (field !== '' || row.length) {
    row.push(field.trim());
    if (row.some((value) => value !== '')) rows.push(row);
  }

  return rows;
};

const normalizeHeader = (header) =>
  String(header)
    .trim()
    .toLowerCase()
    .replace(/\u00a0/g, ' ')
    .replace(/[_-]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ');

const CSV_ALIASES = {
  residents: {
    resident_code: ['resident_code', 'resident code', 'code', 'id_number'],
    first_name: ['first_name', 'first name', 'firstname'],
    middle_name: ['middle_name', 'middle name', 'middlename'],
    last_name: ['last_name', 'last name', 'lastname'],
    birth_date: ['birth_date', 'birth date', 'birthdate', 'date_of_birth'],
    sex: ['sex', 'gender'],
    civil_status: ['civil_status', 'civil status', 'civilstatus'],
    purok: ['purok'],
    occupation: ['occupation'],
    voter_status: ['voter_status', 'voter status', 'voterstatus'],
    contact_number: ['contact_number', 'contact no.', 'contact no', 'contact'],
  },
  transactions: {
    code: ['transaction_code'],
    resident_name: ['payor_payee', 'related_resident_name'],
    record_date: ['date'],
  },
  certificates: {
    code: ['control_number', 'certificate_code'],
    resident_name: ['related_resident_name'],
    record_date: ['issue_date'],
  },
  complaints: {
    code: ['complaint_code'],
    complainant: ['complainant_name'],
    respondent: ['respondent_name'],
    nature: ['type'],
    record_date: ['incident_date'],
  },
  permits: {
    code: ['permit_code'],
    applicant: ['applicant_name'],
    application_date: ['applicationDate', 'record_date'],
    expiry: ['expiry_date'],
  },
};

const parseModuleCSV = (rows, name, fields) => {
  if (!rows.length) return { records: [], matchedColumns: 0 };

  const headers = rows[0].map(normalizeHeader);
  const aliases = CSV_ALIASES[name] || {};
  const columns = fields.map(([key, label]) => {
    const names = [key, label, ...(aliases[key] || [])].map(normalizeHeader);
    return headers.findIndex((header) => names.includes(header));
  });

  return {
    matchedColumns: columns.filter((index) => index >= 0).length,
    records: rows.slice(1).map((values) =>
      Object.fromEntries(
        fields.map(([key], index) => [
          key,
          columns[index] >= 0 ? values[columns[index]]?.trim() || '' : '',
        ])
      )
    ),
  };
};

const normalizeBirthDate = (value) => {
  const date = String(value || '').trim();
  const parts = date.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

  return parts
    ? `${parts[3]}-${parts[2].padStart(2, '0')}-${parts[1].padStart(2, '0')}`
    : date;
};

export function Module({
  name,
  rows,
  residents = [],
  saveRow,
  toggleArchive,
}) {
  const { label, fields } = MODULES[name];
  const fk = fields.find((field) =>
    ['status', 'purok'].includes(field[0])
  );

  const [q, setQ] = useState('');
  const [st, setSt] = useState('');
  const [arch, setArch] = useState(false);
  const [ed, setEd] = useState(null);
  const [prev, setPrev] = useState(null);
  const [importing, setImporting] = useState(false);

  const shown = rows.filter((row) =>
    (arch ? row.archived === true : !row.archived) &&
    (!st || row[fk[0]] === st) &&
    fields.some((field) =>
      String(row[field[0]] ?? '')
        .toLowerCase()
        .includes(q.toLowerCase())
    )
  );

  const save = async (form) => {
    const error = await saveRow(name, form);
    if (!error) setEd(null);
    return error;
  };

  const importCSV = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    setImporting(true);

    try {
      const { records, matchedColumns } = parseModuleCSV(
        parseCSV(await file.text()),
        name,
        fields
      );

      if (!matchedColumns) {
        window.alert(`The CSV headers do not match any fields for ${label}.`);
        return;
      }

      if (!records.length) {
        window.alert(`The CSV file contains no ${label.toLowerCase()} records.`);
        return;
      }

      const key = fields[0][0];
      const codes = new Set(
        rows
          .map((row) => String(row[key] ?? '').trim().toLowerCase())
          .filter(Boolean)
      );

      let nextCertificateSequence =
        name === 'certificates'
          ? getNextCertificateSequence(rows)
          : 0;
      let added = 0;
      const errors = [];

      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        const line = i + 2;

        const missing = fields
          .filter(
            ([field, , , required]) =>
              required &&
              !(name === 'certificates' && field === 'code') &&
              !record[field]
          )
          .map(([field]) => field);

        if (missing.length) {
          errors.push(`Row ${line}: missing ${missing.join(', ')}`);
          continue;
        }

        if (record[key] && codes.has(record[key].toLowerCase())) {
          errors.push(
            `Row ${line}: ${fields[0][1]} ${record[key]} already exists`
          );
          continue;
        }

        const invalidSelect = fields.find(
          ([field, , type, , options]) =>
            type === 'select' &&
            record[field] &&
            !options.includes(record[field])
        );

        if (invalidSelect) {
          errors.push(`Row ${line}: invalid ${invalidSelect[1]}`);
          continue;
        }

        const invalidNumber = fields.find(
          ([field, fieldLabel, type]) =>
            type === 'number' &&
            record[field] &&
            (!Number.isFinite(Number(record[field])) ||
              Number(record[field]) < 0)
        );

        if (invalidNumber) {
          errors.push(
            `Row ${line}: ${invalidNumber[1]} must be a non-negative number`
          );
          continue;
        }

        const payload = {
          ...record,
          ...(name === 'residents'
            ? {
                birth_date: normalizeBirthDate(record.birth_date),
                voter_status: record.voter_status || 'Not registered',
              }
            : {}),
        };

        if (name === 'certificates' && !payload.code) {
          payload.code = formatCertificateCode(nextCertificateSequence);
          nextCertificateSequence++;
        }

        const error = await saveRow(name, payload);

        if (error) {
          errors.push(`Row ${line}: ${error}`);
        } else {
          codes.add(String(payload[key]).toLowerCase());
          added++;

          if (name === 'certificates') {
            nextCertificateSequence = Math.max(
              nextCertificateSequence,
              getNextCertificateSequence([payload])
            );
          }
        }
      }

      const recordType = {
        residents: 'resident',
        transactions: 'transaction',
        certificates: 'certificate',
        complaints: 'complaint',
        permits: 'permit',
      }[name];
      const summary = `${added} ${recordType}${added === 1 ? '' : 's'} imported.`;

      window.alert(
        errors.length
          ? `${summary}\n\nSkipped:\n${errors.join('\n')}`
          : summary
      );
    } catch (error) {
      window.alert(
        `Could not import CSV: ${error.message || 'Unknown error'}`
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <input
          className={inp + ' w-full sm:w-48!'}
          placeholder="Search…"
          value={q}
          onChange={(event) => setQ(event.target.value)}
        />

        {fk && (
          <select
            className={inp + ' w-full sm:w-40!'}
            value={st}
            onChange={(event) => setSt(event.target.value)}
          >
            <option value="">All {fk[1].toLowerCase()}</option>
            {fk[4].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        )}

        <div className="flex gap-2 sm:ml-auto">
          {!arch && (
            <>
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                id={`${name}-csv-input`}
                onChange={importCSV}
              />
              <button
                type="button"
                className={gh + ' flex-1 sm:flex-none'}
                disabled={importing}
                onClick={() =>
                  document.getElementById(`${name}-csv-input`)?.click()
                }
              >
                {importing ? 'Importing…' : 'Import CSV'}
              </button>
            </>
          )}

          <button
            className={gh + ' flex-1 sm:flex-none'}
            onClick={() => setArch(!arch)}
          >
            {arch ? 'View active' : 'View archived'}
          </button>

          {!arch && (
            <button
              className={pri + ' flex-1 sm:flex-none'}
              onClick={() =>
                setEd(
                  name === 'certificates'
                    ? { code: formatCertificateCode(getNextCertificateSequence(rows)) }
                    : {}
                )
              }
            >
              + Add
            </button>
          )}
        </div>
      </div>

      {name === 'transactions' && (
        <p className="mb-3 text-sm text-slate-600">
          Running total:{' '}
          <b className="text-teal-800">
            {peso(
              shown.reduce(
                (sum, row) =>
                  sum +
                  (row.type === 'Disbursement' ? -1 : 1) *
                    Number(row.amount || 0),
                0
              )
            )}
          </b>{' '}
          (collections less disbursements)
        </p>
      )}

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-teal-50 text-teal-900">
            <tr>
              {fields.map((field) => (
                <th key={field[0]} className="whitespace-nowrap px-4 py-3">
                  {field[1]}
                </th>
              ))}
              <th />
            </tr>
          </thead>

          <tbody>
            {shown.map((row) => (
              <tr key={row.id} className="border-t">
                {fields.map((field) => (
                  <td key={field[0]} className="px-4 py-3">
                    {cell(field, row)}
                  </td>
                ))}

                <td className="whitespace-nowrap px-4 py-3 text-right">
                  {name === 'certificates' && (
                    <button
                      type="button"
                      title="Preview certificate"
                      aria-label="Preview certificate"
                      className="mr-3 inline-flex h-8 w-8 items-center justify-center rounded-md text-amber-700 transition hover:bg-amber-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                      onClick={() => setPrev(row)}
                    >
                      <svg
                        aria-hidden="true"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                  )}

                  {!row.archived && (
                    <button
                      type="button"
                      title="Edit record"
                      aria-label="Edit record"
                      className="mr-3 inline-flex h-8 w-8 items-center justify-center rounded-md text-teal-700 transition hover:bg-teal-50 hover:text-teal-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                      onClick={() => setEd(row)}
                    >
                      <svg
                        aria-hidden="true"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                      </svg>
                    </button>
                  )}

                  <button
                    type="button"
                    title={row.archived ? 'Restore record' : 'Archive record'}
                    aria-label={row.archived ? 'Restore record' : 'Archive record'}
                    className={
                      'inline-flex h-8 w-8 items-center justify-center rounded-md transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ' +
                      (row.archived
                        ? 'text-teal-700 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-teal-600'
                        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-slate-500')
                    }
                    onClick={async () => {
                      const error = await toggleArchive(name, row);
                      if (error) window.alert(error);
                    }}
                  >
                    {row.archived ? (
                      <svg
                        aria-hidden="true"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8" />
                        <path d="M3 3v5h5" />
                      </svg>
                    ) : (
                      <svg
                        aria-hidden="true"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <rect x="3" y="4" width="18" height="4" rx="1" />
                        <path d="M5 8v12h14V8M10 12h4" />
                      </svg>
                    )}
                  </button>
                </td>
              </tr>
            ))}

            {!shown.length && (
              <tr>
                <td
                  colSpan={fields.length + 1}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  No matching records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {ed && (
        <Form
          name={name}
          row={ed}
          rows={rows}
          residents={residents}
          onClose={() => setEd(null)}
          onSave={save}
        />
      )}

      {prev && (
        <Modal
          title="Certificate preview"
          wide
          onClose={() => setPrev(null)}
        >
          <Certificate r={prev} residents={residents} />

          <div className="mt-4 text-right">
            <button
              className={pri}
              onClick={() => window.print()}
            >
              Print
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}