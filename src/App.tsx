import { BrowserRouter, Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import RecipesPage from "./pages/RecipesPage";
import RecipeDetailPage from "./pages/RecipeDetailPage";
import RecipeFormPage from "./pages/RecipeFormPage";
import PlannerPage from "./pages/PlannerPage";
import ShoppingListPage from "./pages/ShoppingListPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import AuthPage from "./pages/AuthPage";
import ProtectedRoute from "./components/ProtectedRoute";
import UserAvatar from "./components/UserAvatar";
import NotificationBell from "./components/NotificationBell";
import ThemeToggle from "./components/ThemeToggle";
import { usePlan } from "./hooks/usePlan";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
    isActive
      ? "bg-emerald-600 text-white"
      : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-gray-300 dark:hover:bg-stone-800 dark:hover:text-emerald-400"
  }`;

function Header() {
  const { entries } = usePlan();
  return (
    <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-gray-200 dark:bg-stone-900/90 dark:border-stone-700">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-6">
        <Link to="/" className="font-bold text-lg text-orange-700 dark:text-orange-400">🍳 MealMate</Link>
        <nav className="flex items-center gap-1">
          <NavLink to="/" end className={navClass}>Recipes</NavLink>
          <NavLink to="/planner" className={navClass}>
            Planner{entries.length > 0 && ` (${entries.length})`}
          </NavLink>
          <NavLink to="/shopping-list" className={navClass}>Shopping List</NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <NotificationBell />
          <ThemeToggle />
          <UserAvatar />
        </div>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-stone-900 dark:text-stone-100">
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/signup" element={<AuthPage />} />
          <Route
            path="*"
            element={
              <>
                <Header />
                <main className="max-w-5xl mx-auto px-4 py-6">
                  <ProtectedRoute>
                    <Routes>
                      <Route path="/" element={<RecipesPage />} />
                      <Route path="/recipes/new" element={<RecipeFormPage />} />
                      <Route path="/recipes/:id/edit" element={<RecipeFormPage />} />
                      <Route path="/recipes/:id" element={<RecipeDetailPage />} />
                      <Route path="/planner" element={<PlannerPage />} />
                      <Route path="/shopping-list" element={<ShoppingListPage />} />
                      <Route path="/profile" element={<ProfilePage />} />
                      <Route path="/settings" element={<SettingsPage />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </ProtectedRoute>
                </main>
              </>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
