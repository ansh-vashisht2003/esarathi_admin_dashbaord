import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// ===========================
// 🔢 COUNT-UP ANIMATION HOOK
// ===========================
function useCountUp(target, duration = 800) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const increment = target / (duration / 16); // ~60fps
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [target, duration]);

  return count;
}

export default function Dashboard() {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/rides")
      .then((res) => setRides(res.data || []))
      .catch((err) => console.error("Error fetching rides:", err))
      .finally(() => setLoading(false));
  }, []);

  // ===========================
  // 📊 BAR CHART (LAST 7 DAYS)
  // ===========================
  const chartData = (() => {
    const map = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      map[key] = {
        name: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
        rides: 0,
      };
    }
    rides.forEach((r) => {
      if (!r.createdAt) return;
      const key = new Date(r.createdAt).toISOString().slice(0, 10);
      if (map[key]) map[key].rides += 1;
    });
    return Object.values(map);
  })();

  // ===========================
  // 🥧 STATUS PIE CHART
  // ===========================
  const statusData = useMemo(() => {
    const counts = {};
    rides.forEach((r) => {
      const s = r.status || "Unknown";
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts).map(([status, count]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1),
      value: count,
    }));
  }, [rides]);

  // ===========================
  // 🚗 VEHICLE TYPE PIE CHART
  // ===========================
  const vehicleData = useMemo(() => {
    const counts = {};
    rides.forEach((r) => {
      const v = r.vehicleType || "unknown";
      counts[v] = (counts[v] || 0) + 1;
    });
    return Object.entries(counts).map(([type, count]) => ({
      name: type.charAt(0).toUpperCase() + type.slice(1),
      value: count,
    }));
  }, [rides]);

  // ===========================
  // 💰 REVENUE BY VEHICLE
  // ===========================
  const revenueByVehicle = useMemo(() => {
    const map = {};
    rides.forEach((r) => {
      const type = r.vehicleType || "unknown";
      const fare = Number(r.fare || 0);
      map[type] = (map[type] || 0) + fare;
    });
    return Object.entries(map).map(([type, revenue]) => ({
      name: type.charAt(0).toUpperCase() + type.slice(1),
      value: Math.round(revenue),
    }));
  }, [rides]);

  // ===========================
  // 🏆 TOP DRIVERS
  // ===========================
  const topDrivers = useMemo(() => {
    const map = {};
    rides.forEach((r) => {
      if (!r.captain) return;

      let name = "Unknown Driver";

      if (typeof r.captain === "object") {
        if (r.captain.fullname?.firstname) {
          name = `${r.captain.fullname.firstname} ${r.captain.fullname.lastname || ""}`;
        } else if (r.captain.email) {
          name = r.captain.email;
        }
      }

      map[name] = (map[name] || 0) + 1;
    });

    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [rides]);

  // ===========================
  // 🗺️ TOP ROUTES
  // ===========================
  const topRoutes = useMemo(() => {
    const map = {};
    rides.forEach((r) => {
      if (!r.pickup || !r.destination) return;
      const route = `${r.pickup} → ${r.destination}`;
      map[route] = (map[route] || 0) + 1;
    });

    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [rides]);

  const STATUS_COLORS = ["#16a34a", "#facc15", "#ef4444", "#22c55e", "#0f766e"];
  const VEHICLE_COLORS = ["#f97316", "#22c55e", "#3b82f6", "#a855f7"];
  const REVENUE_COLORS = ["#0f766e", "#16a34a", "#2563eb", "#9333ea"];

  const totalRides = rides.length;
  const completed = rides.filter((r) => r.status === "completed").length;
  const cancelled = rides.filter((r) => r.status === "cancelled").length;

  // ✅ animated numbers
  const totalRidesCount = useCountUp(totalRides);
  const completedCount = useCountUp(completed);
  const cancelledCount = useCountUp(cancelled);

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen text-green-700 text-xl font-semibold">
        Loading Dashboard...
      </div>
    );

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-lime-50">

      {/* ================= SIDEBAR ================= */}
      <aside className="w-64 bg-white shadow-xl border-r border-green-200 p-6 fixed h-screen">
        <h2 className="text-2xl font-bold text-green-700 mb-10">Admin</h2>

        <nav className="space-y-5 text-gray-700 font-medium">
          <div onClick={() => navigate("/")} className="cursor-pointer text-green-700 font-semibold">
            Dashboard
          </div>
          <div onClick={() => navigate("/rides")} className="cursor-pointer hover:text-green-600">
            Rides
          </div>
          <div onClick={() => navigate("/captains")} className="cursor-pointer hover:text-green-600">
            Captains
          </div>
        </nav>

        <div className="mt-auto text-xs text-gray-400 absolute bottom-6">
          © E-Saarathi
        </div>
      </aside>

      {/* ================= MAIN ================= */}
      <div className="flex-1 flex flex-col ml-64">

        {/* ================= TOPBAR ================= */}
        <header className="bg-white shadow-sm px-8 py-4 flex justify-between items-center border-b border-green-200 sticky top-0 z-10">
          <h1 className="text-xl font-semibold text-green-700 tracking-wide">
            E-Saarathi Analytics Dashboard
          </h1>
          <button className="text-sm font-medium text-green-700 hover:text-green-900">
            Logout
          </button>
        </header>

        {/* ================= CONTENT ================= */}
        <main className="p-8 space-y-8">

          {/* ================= STATS CARDS ================= */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-md p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Rides</p>
                <h2 className="text-3xl font-bold text-green-700">
                  {totalRidesCount}
                </h2>
              </div>
              <div className="w-12 h-12 bg-green-100 text-green-700 flex items-center justify-center rounded-full text-xl">
                🚕
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Completed Rides</p>
                <h2 className="text-3xl font-bold text-emerald-600">
                  {completedCount}
                </h2>
              </div>
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 flex items-center justify-center rounded-full text-xl">
                ✅
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Cancelled Rides</p>
                <h2 className="text-3xl font-bold text-red-600">
                  {cancelledCount}
                </h2>
              </div>
              <div className="w-12 h-12 bg-red-100 text-red-600 flex items-center justify-center rounded-full text-xl">
                ❌
              </div>
            </div>
          </div>

          {/* ================= CHARTS ================= */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            {/* Ride Volume */}
            <div className="bg-white p-6 rounded-xl shadow-md">
              <h3 className="text-lg font-semibold mb-4 text-green-700">
                📊 Ride Volume (Last 7 Days)
              </h3>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="rides" fill="#16a34a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Status Pie */}
            <div className="bg-white p-6 rounded-xl shadow-md">
              <h3 className="text-lg font-semibold mb-4 text-green-700">
                🥧 Ride Status
              </h3>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}>
                      {statusData.map((_, i) => (
                        <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Vehicle Usage */}
            <div className="bg-white p-6 rounded-xl shadow-md">
              <h3 className="text-lg font-semibold mb-4 text-green-700">
                🚗 Vehicle Usage
              </h3>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={vehicleData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90}>
                      {vehicleData.map((_, i) => (
                        <Cell key={i} fill={VEHICLE_COLORS[i % VEHICLE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Revenue */}
            <div className="bg-white p-6 rounded-xl shadow-md">
              <h3 className="text-lg font-semibold mb-4 text-green-700">
                💰 Revenue by Vehicle
              </h3>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={revenueByVehicle} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90}>
                      {revenueByVehicle.map((_, i) => (
                        <Cell key={i} fill={REVENUE_COLORS[i % REVENUE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `₹${v}`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* ================= TOP DRIVERS + ROUTES ================= */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            {/* Top Drivers */}
            <div className="bg-white p-6 rounded-xl shadow-md">
              <h3 className="text-lg font-semibold mb-4 text-green-700">
                🏆 Top Drivers
              </h3>
              <ul className="space-y-3 text-sm">
                {topDrivers.map(([name, count], i) => (
                  <li key={name} className="flex justify-between border-b pb-2">
                    <span>{i + 1}. {name}</span>
                    <span className="font-semibold text-green-700">
                      {count}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Top Routes */}
            <div className="bg-white p-6 rounded-xl shadow-md">
              <h3 className="text-lg font-semibold mb-4 text-green-700">
                🗺️ Top Routes
              </h3>
              <ul className="space-y-3 text-sm">
                {topRoutes.map(([route, count], i) => (
                  <li key={route} className="flex justify-between border-b pb-2">
                    <span>{i + 1}. {route}</span>
                    <span className="font-semibold text-green-700">
                      {count}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

        </main>
      </div>
    </div>
  );
}
