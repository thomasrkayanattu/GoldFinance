
export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">System Settings</h1>
        <p className="text-gray-600">Manage configuration, roles, and security policies.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Security</h2>
          <div className="space-y-2 text-sm text-gray-700">
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded" /> Require 2FA for admins
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded" /> Enforce strong passwords
            </label>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Notifications</h2>
          <div className="space-y-2 text-sm text-gray-700">
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded" /> Email alerts for loan defaults
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded" /> Weekly analytics report
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
