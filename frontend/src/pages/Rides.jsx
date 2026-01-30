import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Rides() {
  const [rides, setRides] = useState([]);
  const [selected, setSelected] = useState(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // ================= FETCH RIDES =================
  useEffect(() => {
    setLoading(true);
    axios
      .get("http://localhost:5000/api/rides")
      .then((res) => setRides(res.data || []))
      .catch((err) => console.error("Error fetching rides:", err))
      .finally(() => setLoading(false));
  }, []);

  // ================= FILTER + SEARCH =================
  const filtered = useMemo(() => {
    let arr = [...rides];

    if (statusFilter) {
      arr = arr.filter(
        (r) => (r.status || "").toLowerCase() === statusFilter.toLowerCase()
      );
    }

    if (q.trim()) {
      const qq = q.toLowerCase();
      arr = arr.filter(
        (r) =>
          (r.pickup || "").toLowerCase().includes(qq) ||
          (r.destination || "").toLowerCase().includes(qq) ||
          String(r.otp || "").includes(qq) ||
          (r.vehicleType || "").toLowerCase().includes(qq)
      );
    }

    return arr;
  }, [rides, q, statusFilter]);

  // ================= PAGINATION =================
  const pageCount = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageItems = filtered.slice((page - 1) * perPage, page * perPage);

  useEffect(() => {
    if (page > pageCount) setPage(1);
  }, [pageCount]);

  // ================= CSV DOWNLOAD (FILTERED DATA) =================
  const downloadFilteredCSV = () => {
    if (!filtered.length) {
      alert("No data to export!");
      return;
    }

    const data = filtered.map((r, i) => ({
      No: i + 1,
      Pickup: r.pickup || "",
      Destination: r.destination || "",
      Vehicle: r.vehicleType || "",
      Fare: r.fare || "",
      Status: r.status || "",
      Distance_m: r.distance || "",
      Duration_s: r.duration || "",
      OTP: r.otp || "",
      Driver:
        r.captain?.fullname?.firstname
          ? `${r.captain.fullname.firstname} ${r.captain.fullname.lastname || ""}`
          : "N/A",
    }));

    const headers = Object.keys(data[0]);

    const csvRows = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((field) => `"${String(row[field]).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ];

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;

    const fileName =
      statusFilter || q ? "filtered_rides.csv" : "all_rides.csv";

    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-lime-50">

      {/* ================= SIDEBAR ================= */}
      <aside className="w-64 bg-white shadow-xl border-r border-green-200 p-6 fixed h-screen">
        <h2 className="text-2xl font-bold text-green-700 mb-10">Admin</h2>

        <nav className="space-y-5 text-gray-700 font-medium">
          <div
            onClick={() => navigate("/")}
            className="cursor-pointer hover:text-green-700"
          >
            Dashboard
          </div>

          <div className="cursor-pointer text-green-700 font-semibold">
            Rides
          </div>

          <div
            onClick={() => navigate("/captains")}
            className="cursor-pointer hover:text-green-600"
          >
            Captains
          </div>
        </nav>

        <div className="mt-auto text-xs text-gray-400 absolute bottom-6">
          © E-Saarathi
        </div>
      </aside>

      {/* ================= MAIN ================= */}
      <div className="flex-1 ml-64 flex flex-col">

        {/* ================= NAVBAR ================= */}
        <header className="bg-white shadow-sm px-8 py-4 flex justify-between items-center border-b border-green-200 sticky top-0 z-10">
          <h1 className="text-xl font-semibold text-green-700">
            🚕 Rides Management
          </h1>
          <button className="text-sm font-medium text-green-700 hover:text-green-900">
            Logout
          </button>
        </header>

        {/* ================= CONTENT ================= */}
        <main className="p-8 space-y-6">

          {/* ================= FILTER BAR ================= */}
          <div className="bg-white rounded-xl shadow-md p-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">

            <div className="flex gap-2 items-center w-full md:w-auto">
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search pickup / destination / otp / vehicle"
                className="px-3 py-2 border border-green-200 rounded-lg w-full md:w-80 focus:outline-none focus:ring-2 focus:ring-green-300"
              />

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-300"
              >
                <option value="">All Status</option>
                <option value="completed">Completed</option>
                <option value="ongoing">Ongoing</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {/* ✅ DOWNLOAD BUTTON */}
            <div className="flex items-center gap-3">
              <div className="text-sm text-green-700 font-semibold">
                Total Rides: {filtered.length}
              </div>

              <button
                onClick={downloadFilteredCSV}
                className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
              >
                ⬇ Download CSV
              </button>
            </div>
          </div>

          {/* ================= TABLE ================= */}
          <div className="bg-white rounded-xl shadow-md overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-green-50 text-green-700">
                  <th className="p-3 text-left">#</th>
                  <th className="p-3 text-left">Pickup</th>
                  <th className="p-3 text-left">Destination</th>
                  <th className="p-3 text-left">Vehicle</th>
                  <th className="p-3 text-left">Fare</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Duration</th>
                  <th className="p-3 text-left">Distance</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="p-6 text-center text-gray-500">
                      Loading rides...
                    </td>
                  </tr>
                ) : pageItems.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="p-6 text-center text-gray-500">
                      No rides found
                    </td>
                  </tr>
                ) : (
                  pageItems.map((r, idx) => (
                    <tr
                      key={r._id}
                      className="border-t hover:bg-green-50 cursor-pointer transition"
                      onClick={() => setSelected(r)}
                    >
                      <td className="p-3">
                        {(page - 1) * perPage + idx + 1}
                      </td>
                      <td className="p-3">{r.pickup}</td>
                      <td className="p-3">{r.destination}</td>

                      <td className="p-3">
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 capitalize">
                          {r.vehicleType || "N/A"}
                        </span>
                      </td>

                      <td className="p-3 font-semibold text-green-700">
                        ₹{r.fare}
                      </td>

                      <td className="p-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${
                            r.status === "completed"
                              ? "bg-green-100 text-green-700"
                              : r.status === "cancelled"
                              ? "bg-red-100 text-red-600"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>

                      <td className="p-3">{r.duration}s</td>
                      <td className="p-3">{r.distance} m</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* ================= PAGINATION ================= */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-4 py-1.5 border border-green-300 rounded-lg text-green-700 hover:bg-green-50 disabled:opacity-50"
                disabled={page === 1}
              >
                Prev
              </button>
              <button
                onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                className="px-4 py-1.5 border border-green-300 rounded-lg text-green-700 hover:bg-green-50 disabled:opacity-50"
                disabled={page === pageCount}
              >
                Next
              </button>
            </div>

            <div className="text-sm text-gray-600">
              Page {page} of {pageCount}
            </div>
          </div>
        </main>
      </div>

      {/* ================= RIGHT PANEL (RIDE DETAILS) ================= */}
      {selected && (
        <div className="w-96 bg-white shadow-xl border-l border-green-200 p-6 fixed right-0 top-0 h-screen overflow-y-auto">
          <h3 className="text-lg font-semibold text-green-700 mb-4">
            Ride Details
          </h3>

          <div className="space-y-3 text-sm">
            <p><b>Pickup:</b> {selected.pickup}</p>
            <p><b>Destination:</b> {selected.destination}</p>
            <p><b>Vehicle:</b> {selected.vehicleType}</p>
            <p><b>Fare:</b> ₹{selected.fare}</p>
            <p><b>Status:</b> {selected.status}</p>
            <p><b>OTP:</b> {selected.otp}</p>
            <p><b>Distance:</b> {selected.distance} m</p>
            <p><b>Duration:</b> {selected.duration} sec</p>
            <p>
              <b>Driver:</b>{" "}
              {selected.captain?.fullname?.firstname
                ? `${selected.captain.fullname.firstname} ${selected.captain.fullname.lastname}`
                : "N/A"}
            </p>
          </div>

          <button
            onClick={() => setSelected(null)}
            className="mt-6 w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
