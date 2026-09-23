import { Link, Outlet } from "react-router-dom";

export function AppShell() {
  return (
    <div className="min-h-screen bg-gray-100 text-gray-950">
      <header className="border-b bg-white px-6 py-4">
        <nav className="flex flex-wrap gap-4" aria-label="Main navigation">
          <Link to="/home">Home</Link>
          <Link to="/foods">Foods</Link>
          <Link to="/meals">Meals</Link>
          <Link to="/weight/history">Weight</Link>
          <Link to="/settings">Settings</Link>
        </nav>
      </header>
      <div className="mx-auto max-w-5xl p-6">
        <Outlet />
      </div>
    </div>
  );
}
