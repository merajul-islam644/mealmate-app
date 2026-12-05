import { useState } from "react";
import { Link } from "react-router-dom";
import { profileRepo, type Profile } from "../lib/storage";

const inputClass =
  "w-full rounded-lg border border-gray-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-gray-900 dark:text-stone-100 placeholder-gray-400 dark:placeholder-stone-500 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-500/30";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>(() => profileRepo.get());
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const set = (patch: Partial<Profile>) => {
    setProfile((p) => ({ ...p, ...patch }));
    setSaved(false);
  };

  const handleSave = () => {
    if (!profile.name.trim()) {
      setError("Name is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    profileRepo.save({ ...profile, name: profile.name.trim(), email: profile.email.trim() });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  const initials =
    profile.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "U";

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 text-xl font-semibold text-white shadow">
          {initials}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-stone-100">Profile</h1>
          <p className="text-sm text-gray-500 dark:text-stone-400">Manage your personal information.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 dark:border-stone-700 bg-white dark:bg-stone-800 p-6 shadow-sm">
        <div className="space-y-4">
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700 dark:text-stone-300">
              Name
            </label>
            <input
              id="name"
              className={inputClass}
              value={profile.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder="Your name"
            />
          </div>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700 dark:text-stone-300">
              Email
            </label>
            <input
              id="email"
              type="email"
              className={inputClass}
              value={profile.email}
              onChange={(e) => set({ email: e.target.value })}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="bio" className="mb-1 block text-sm font-medium text-gray-700 dark:text-stone-300">
              Bio
            </label>
            <textarea
              id="bio"
              rows={3}
              className={inputClass}
              value={profile.bio}
              onChange={(e) => set({ bio: e.target.value })}
              placeholder="A little about you and your cooking style…"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-900/30 px-3 py-2 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          {saved && (
            <p role="status" className="rounded-lg bg-emerald-50 dark:bg-emerald-900/30 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400">
              ✓ Profile saved.
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleSave}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Save changes
            </button>
            <Link
              to="/"
              className="rounded-lg border border-gray-300 dark:border-stone-600 px-4 py-2 text-sm font-medium text-gray-600 dark:text-stone-300 transition-colors hover:bg-gray-50 dark:hover:bg-stone-700"
            >
              Back to recipes
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
