import { useState } from 'react'
import { MODULES } from '../modules'
import { inp, pri, gh, peso } from '../ui'
import { Seal } from './Common'

const normalizeDate = (value) => {
  const date = String(value ?? '').trim();
  if (!date) return '';

  const isoDate = date.match(/^\d{4}-\d{2}-\d{2}/);
  if (isoDate) return isoDate[0];

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return '';

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
  const day = String(parsedDate.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const formatValue = (field, row) => {
  const value = row[field[0]];

  if (value == null || value === '') return '—';
  if (field[2] === 'number') return peso(value);

  if (field[2] === 'date') {
    const date = normalizeDate(value);
    if (!date) return value;

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-PH');
  }

  return value;
};

export function Reports({ data }) {
  const [name, setName] = useState('residents');
  const [search, setSearch] = useState('');
  const [selectFilters, setSelectFilters] = useState({});
  const [numberFilters, setNumberFilters] = useState({});
  const [dateField, setDateField] = useState(
    MODULES.residents.fields.find((field) => field[2] === 'date')?.[0] || ''
  );
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [generated, setGenerated] = useState(false);

  const fields = MODULES[name].fields;
  const selectFields = fields.filter((field) => field[2] === 'select');
  const dateFields = fields.filter((field) => field[2] === 'date');
  const numberFields = fields.filter((field) => field[2] === 'number');
  const searchTerm = search.trim().toLowerCase();

  const invalidDateRange = Boolean(dateFrom && dateTo && dateFrom > dateTo);
  const invalidNumberRange = numberFields.some((field) => {
    const range = numberFilters[field[0]] || {};
    return (
      range.min !== '' &&
      range.min != null &&
      range.max !== '' &&
      range.max != null &&
      Number(range.min) > Number(range.max)
    );
  });

  const filteredRows = (data[name] || []).filter((row) => {
    if (row.archived) return false;

    if (
      searchTerm &&
      !fields.some((field) =>
        String(row[field[0]] ?? '')
          .toLowerCase()
          .includes(searchTerm)
      )
    ) {
      return false;
    }

    for (const field of selectFields) {
      const selectedValue = selectFilters[field[0]];
      if (selectedValue && row[field[0]] !== selectedValue) return false;
    }

    if (dateField && (dateFrom || dateTo)) {
      const rowDate = normalizeDate(row[dateField]);

      if (!rowDate) return false;
      if (dateFrom && rowDate < dateFrom) return false;
      if (dateTo && rowDate > dateTo) return false;
    }

    for (const field of numberFields) {
      const range = numberFilters[field[0]] || {};
      const value = Number(row[field[0]]);

      if (range.min !== '' && range.min != null) {
        if (!Number.isFinite(value) || value < Number(range.min)) return false;
      }

      if (range.max !== '' && range.max != null) {
        if (!Number.isFinite(value) || value > Number(range.max)) return false;
      }
    }

    return true;
  });

  const changeModule = (event) => {
    const nextName = event.target.value;
    const nextDateField =
      MODULES[nextName].fields.find((field) => field[2] === 'date')?.[0] || '';

    setName(nextName);
    setSearch('');
    setSelectFilters({});
    setNumberFilters({});
    setDateField(nextDateField);
    setDateFrom('');
    setDateTo('');
    setGenerated(false);
  };

  const clearFilters = () => {
    setSearch('');
    setSelectFilters({});
    setNumberFilters({});
    setDateFrom('');
    setDateTo('');
  };

  const updateNumberFilter = (key, bound, value) => {
    setNumberFilters((current) => ({
      ...current,
      [key]: {
        ...current[key],
        [bound]: value,
      },
    }));
  };

  const csv = () => {
    const escapeCSV = (value) =>
      '"' + String(value ?? '').replace(/"/g, '""') + '"';

    const content = [
      fields.map((field) => escapeCSV(field[1])).join(','),
      ...filteredRows.map((row) =>
        fields.map((field) => escapeCSV(row[field[0]])).join(',')
      ),
    ].join('\n');

    const url = URL.createObjectURL(
      new Blob(['\ufeff' + content], { type: 'text/csv' })
    );
    const link = document.createElement('a');

    link.href = url;
    link.download = `${name}-report.csv`;
    link.click();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div>
      <section className="mb-4 rounded-xl bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-sm">
            Report section
            <select
              className={inp + ' mt-1'}
              value={name}
              onChange={changeModule}
            >
              {Object.entries(MODULES).map(([key, module]) => (
                <option key={key} value={key}>
                  {module.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            Search records
            <input
              className={inp + ' mt-1'}
              type="search"
              placeholder="Search any report field…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          {selectFields.map(([key, label, , , options]) => (
            <label key={key} className="block text-sm">
              {label}
              <select
                className={inp + ' mt-1'}
                value={selectFilters[key] || ''}
                onChange={(event) =>
                  setSelectFilters((current) => ({
                    ...current,
                    [key]: event.target.value,
                  }))
                }
              >
                <option value="">All</option>
                {options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          ))}

          {dateFields.length > 0 && (
            <>
              <label className="block text-sm">
                Filter dates by
                {dateFields.length > 1 ? (
                  <select
                    className={inp + ' mt-1'}
                    value={dateField}
                    onChange={(event) => setDateField(event.target.value)}
                  >
                    {dateFields.map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="mt-1 block rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-700">
                    {dateFields[0][1]}
                  </span>
                )}
              </label>

              <label className="block text-sm">
                From date
                <input
                  className={inp + ' mt-1'}
                  type="date"
                  value={dateFrom}
                  max={dateTo || undefined}
                  onChange={(event) => setDateFrom(event.target.value)}
                />
              </label>

              <label className="block text-sm">
                To date
                <input
                  className={inp + ' mt-1'}
                  type="date"
                  value={dateTo}
                  min={dateFrom || undefined}
                  onChange={(event) => setDateTo(event.target.value)}
                />
              </label>
            </>
          )}

          {numberFields.map(([key, label]) => {
            const range = numberFilters[key] || {};

            return (
              <div key={key} className="block text-sm">
                {label} range
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <label>
                    <span className="sr-only">Minimum {label}</span>
                    <input
                      className={inp}
                      type="number"
                      step="any"
                      placeholder="Minimum"
                      value={range.min ?? ''}
                      onChange={(event) =>
                        updateNumberFilter(key, 'min', event.target.value)
                      }
                    />
                  </label>
                  <label>
                    <span className="sr-only">Maximum {label}</span>
                    <input
                      className={inp}
                      type="number"
                      step="any"
                      placeholder="Maximum"
                      value={range.max ?? ''}
                      onChange={(event) =>
                        updateNumberFilter(key, 'max', event.target.value)
                      }
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>

        {invalidDateRange && (
          <p className="mt-3 text-sm text-red-600">
            The start date must be on or before the end date.
          </p>
        )}

        {invalidNumberRange && (
          <p className="mt-3 text-sm text-red-600">
            A minimum value cannot be greater than its maximum.
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            className={pri}
            disabled={invalidDateRange || invalidNumberRange}
            onClick={() => setGenerated(true)}
          >
            Generate report
          </button>
          <button className={gh} onClick={clearFilters}>
            Clear filters
          </button>

          {generated && filteredRows.length > 0 && (
            <>
              <button className={gh} onClick={() => window.print()}>
                Print
              </button>
              <button className={gh} onClick={csv}>
                Export CSV
              </button>
            </>
          )}
        </div>
      </section>

      {generated && filteredRows.length === 0 && (
        <p className="text-sm text-slate-500">
          No records match the selected filters.
        </p>
      )}

      {generated && filteredRows.length > 0 && (
        <div className="print-area overflow-x-auto rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-3 flex items-center gap-3 border-b-2 border-amber-500 pb-3">
            <Seal size={48} />
            <div>
              <p className="font-semibold text-teal-900">
                Barangay Mahay · {MODULES[name].label} Report
              </p>
              <p className="text-xs text-slate-500">
                {filteredRows.length} record(s)
              </p>
            </div>
          </div>

          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                {fields.map((field) => (
                  <th key={field[0]} className="py-2 pr-3">
                    {field[1]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr key={row.id} className="border-b">
                  {fields.map((field) => (
                    <td key={field[0]} className="py-2 pr-3">
                      {formatValue(field, row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}