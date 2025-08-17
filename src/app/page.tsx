import Link from "next/link";

export default function HomePage() {
  return (
    <>
      {/* Navbar */}
      <nav className="bg-white shadow-md">
       <div className="h-20 w-full pl-6 pr-10 flex justify-between items-center">

          <h1 className="text-xl font-bold text-blue-600 ">TaskManager</h1>
          <ul className="flex gap-10 text-gray-700 font-medium">
            <li className="hover:text-blue-600 cursor-pointer">Home</li>
            <li className="hover:text-blue-600 cursor-pointer">Tasks</li>
            <li className="hover:text-blue-600 cursor-pointer">About</li>
          </ul>
        </div>
      </nav>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md text-center">
          <h2 className="text-2xl font-semibold mb-4">Welcome 👋</h2>
          <p className="text-gray-600 mb-6">
            This is your{" "}
            <span className="font-bold text-blue-600">Task Manager</span> app.
            Soon we’ll connect it with Django!
          </p>

          {/* 👇 Wrap button in Link */}
          <Link href="/tasks">
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg shadow-md transition">
              Get Started
            </button>
          </Link>
        </div>
      </main>
    </>
  );
}
