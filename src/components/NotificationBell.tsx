import { useEffect, useRef, useState } from "react";
import { usePlan } from "../hooks/usePlan";
import { recipeRepo } from "../lib/storage";

type Notification = { id: string; title: string; detail: string };

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { entries } = usePlan();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const recipes = recipeRepo.list();
  const notifications: Notification[] = entries
    .filter((e) => e.date >= today)
    .slice(0, 5)
    .map((e) => ({
      id: e.id,
      title: "Meal planned",
      detail: `${recipes.find((r) => r.id === e.recipeId)?.title ?? "Recipe"} on ${e.date}`,
    }));

  return (
    <div ref={ref} className="relative">
      <button
        aria-label="Notifications"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm transition-colors hover:bg-gray-50 hover:text-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700 dark:hover:text-emerald-400"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {notifications.length > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
            {notifications.length}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 origin-top-right rounded-xl border border-gray-200 bg-white py-1 shadow-lg dark:border-stone-700 dark:bg-stone-800"
        >
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-stone-500">
            Notifications
          </p>
          {notifications.length === 0 ? (
            <p className="px-3 py-3 text-sm text-gray-500 dark:text-stone-400">You're all caught up 🎉</p>
          ) : (
            notifications.map((n) => (
              <div key={n.id} role="menuitem" className="px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-stone-700">
                <p className="font-medium text-gray-800 dark:text-stone-100">{n.title}</p>
                <p className="text-xs text-gray-500 dark:text-stone-400">{n.detail}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
