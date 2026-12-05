import { useState } from "react";
import { Link } from "react-router-dom";
import { settingsRepo, type Settings } from "../lib/storage";

type ToggleRowProps = {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
};

function ToggleRow({ id, title, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-800 dark:text-stone-200">
          {title}
        </label>
        <p className="text-sm text-gray-500 dark:text-stone-400">{description}</p>
      </div>
      <button
        id={id}
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
          checked ? "bg-emerald-600" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(() => settingsRepo.get());
  const [saved, setSaved] = useState(false);

  const set = (patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }));
    setSaved(false);
  };

  const handleSave = () => {
    settingsRepo.save(settings);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-stone-100">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-stone-400">Customize how Kitchenly works for you.</p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-stone-700 dark:bg-stone-800">
        <div className="divide-y divide-gray-100">
          <div className="flex items-center justify-between gap-4 pb-4">
            <div>
              <p className="text-sm font-medium text-gray-800 dark:text-stone-200">Units</p>
              <p className="text-sm text-gray-500 dark:text-stone-400">Measurement system for ingredients.</p>
            </div>
            <div className="flex rounded-lg border border-gray-300 dark:border-stone-600 p-0.5">
              {(["metric", "imperial"] as const).map((u) => (
                <button
                  key={u}
                  onClick={() => set({ units: u })}
                  aria-pressed={settings.units === u}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-colors ${
                    settings.units === u
                      ? "bg-emerald-600 text-white"
                      : "text-gray-600 hover:bg-gray-50 dark:text-stone-400 dark:hover:bg-stone-700"
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <ToggleRow
            id="email-notifications"
            title="Email notifications"
            description="Get notified about meal plan reminders."
            checked={settings.emailNotifications}
            onChange={(v) => set({ emailNotifications: v })}
          />
          <ToggleRow
            id="weekly-summary"
            title="Weekly summary"
            description="A weekly digest of planned meals and shopping needs."
            checked={settings.weeklySummary}
            onChange={(v) => set({ weeklySummary: v })}
          />

          <div className="flex items-center gap-3 pt-4">
            <button
              onClick={handleSave}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Save settings
            </button>
            <Link
              to="/"
              className="rounded-lg border border-gray-300 dark:border-stone-600 px-4 py-2 text-sm font-medium text-gray-600 dark:text-stone-300 transition-colors hover:bg-gray-50 dark:hover:bg-stone-700"
            >
              Back to recipes
            </Link>
          </div>
        </div>

        {saved && (
          <p role="status" className="mt-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/40 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
            ✓ Settings saved.
          </p>
        )}
      </div>
    </div>
  );
}
