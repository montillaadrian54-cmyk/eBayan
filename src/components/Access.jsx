import { inp } from '../ui';

/**
 * Access Control Component
 * Renders a responsive table for managing system users' roles and account statuses.
 *
 * @param {Object}   props
 * @param {Array}    props.users      - List of user objects ({ id, display_name, full_name, email, role, status })
 * @param {Function} props.updateUser - Async handler to persist user updates (id, payload) => Promise<string | null>
 */
export function Access({ users, updateUser }) {
  /**
   * Wrapper around updateUser to handle errors via browser alert.
   *
   * @param {string|number} id      - Target user ID
   * @param {Object}        payload - Partial user fields to update (e.g., { role } or { status })
   */
  const handleUpdate = async (id, payload) => {
    const error = await updateUser(id, payload);
    if (error) {
      window.alert(error);
    }
  };

  return (
    // Responsive horizontal scroll container for smaller screens
    <div className="-mx-3 overflow-x-auto rounded-xl bg-white shadow-sm sm:mx-0">
      <table className="w-full min-w-[620px] text-left text-sm">
        {/* Table Header */}
        <thead className="bg-teal-50 text-teal-900">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>

        {/* Table Body: Map through all registered users */}
        <tbody>
          {users.map((user) => {
            const isActive = user.status === 'active';

            return (
              <tr key={user.id} className="border-t">
                {/* User Name (falls back to full_name or email if display_name is missing) */}
                <td className="px-4 py-3">
                  {user.display_name || user.full_name || user.email}
                </td>

                {/* User Email */}
                <td className="px-4 py-3">{user.email}</td>

                {/* Role Selector Dropdown */}
                <td className="px-4 py-3">
                  <select
                    className={`${inp} w-36!`}
                    value={user.role}
                    onChange={(e) =>
                      handleUpdate(user.id, { role: e.target.value })
                    }
                  >
                    <option value="official">Official</option>
                    <option value="staff">Staff</option>
                    <option value="personnel">Personnel</option>
                  </select>
                </td>

                {/* Account Status Toggle Pill (Active <-> Suspended) */}
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdate(user.id, {
                        status: isActive ? 'suspended' : 'active',
                      })
                    }
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      isActive
                        ? 'bg-teal-100 text-teal-800'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {isActive ? 'Active' : 'Suspended'}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}