import { peso } from '../ui'

export function Dashboard({ data }) {
  const active = (key) =>
    data[key].filter((record) => !record.archived)

  const collections = active('transactions').reduce(
    (total, record) =>
      total +
      (record.type === 'Disbursement'
        ? 0
        : Number(record.amount || 0)),
    0
  )

  const kpi = [
    ['Residents', active('residents').length],
    ['Collections', peso(collections)],
    ['Certificates issued', active('certificates').length],
    [
      'Open complaints',
      active('complaints').filter(
        (record) => record.status !== 'Settled'
      ).length
    ],
    [
      'Pending permits',
      active('permits').filter(
        (record) => record.status === 'Pending'
      ).length
    ]
  ]

  const statusConfig = [
    {
      name: 'Open',
      color: 'bg-amber-500',
      text: 'text-amber-700',
      soft: 'bg-amber-50'
    },
    {
      name: 'Under Mediation',
      color: 'bg-sky-500',
      text: 'text-sky-700',
      soft: 'bg-sky-50'
    },
    {
      name: 'Settled',
      color: 'bg-emerald-500',
      text: 'text-emerald-700',
      soft: 'bg-emerald-50'
    },
    {
      name: 'Escalated',
      color: 'bg-red-500',
      text: 'text-red-700',
      soft: 'bg-red-50'
    }
  ]

  const complaints = active('complaints')
  const complaintStatuses = statusConfig.map((status) => ({
    ...status,
    count: complaints.filter(
      (complaint) => complaint.status === status.name
    ).length
  }))

  const totalComplaints = complaints.length

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {kpi.map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border-t-4 border-amber-500 bg-white p-4 shadow-sm"
          >
            <p className="break-words text-xl font-bold text-teal-800 sm:text-2xl">
              {value}
            </p>
            <p className="mt-1 text-sm text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-teal-900">
              Complaints by status
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Current complaint and blotter distribution
            </p>
          </div>

          <div className="text-right">
            <p className="text-2xl font-bold text-teal-800">
              {totalComplaints}
            </p>
            <p className="text-xs text-slate-500">Total</p>
          </div>
        </div>

        <div className="mb-5 flex h-3 overflow-hidden rounded-full bg-slate-100">
          {complaintStatuses.map((status) => {
            const width =
              totalComplaints === 0
                ? 0
                : (status.count / totalComplaints) * 100

            return (
              <div
                key={status.name}
                className={status.color}
                style={{ width: `${width}%` }}
                title={`${status.name}: ${status.count}`}
              />
            )
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {complaintStatuses.map((status) => {
            const percentage =
              totalComplaints === 0
                ? 0
                : Math.round(
                    (status.count / totalComplaints) * 100
                  )

            return (
              <div
                key={status.name}
                className="flex items-center justify-between rounded-lg border border-slate-100 p-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`h-9 w-1.5 rounded-full ${status.color}`}
                  />

                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      {status.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {percentage}% of total
                    </p>
                  </div>
                </div>

                <span
                  className={`min-w-10 rounded-full px-3 py-1 text-center text-sm font-bold ${status.soft} ${status.text}`}
                >
                  {status.count}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}