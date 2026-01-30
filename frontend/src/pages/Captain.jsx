import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Captains() {
  const [captains, setCaptains] = useState([]);
  const [rides, setRides] = useState([]);
  const [selected, setSelected] = useState(null);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // ================= FETCH DATA =================
  useEffect(() => {
    setLoading(true);

    Promise.all([
      axios.get("http://localhost:5000/api/captains"),
      axios.get("http://localhost:5000/api/rides"),
    ])
      .then(([captainsRes, ridesRes]) => {
        setCaptains(captainsRes.data || []);
        setRides(ridesRes.data || []);
      })
      .catch((err) => console.error("Error fetching data:", err))
      .finally(() => setLoading(false));
  }, []);

  // ================= COUNT RIDES PER CAPTAIN =================
  const ridesCountMap = useMemo(() => {
    const map = {};
    rides.forEach((r) => {
      if (!r.captain) return;
      const id =
        typeof r.captain === "object" ? r.captain._id : r.captain;
      map[id] = (map[id] || 0) + 1;
    });
    return map;
  }, [rides]);

  // ================= SEARCH FILTER =================
  const filtered = useMemo(() => {
    let arr = [...captains];

    if (q.trim()) {
      const qq = q.toLowerCase();
      arr = arr.filter(
        (c) =>
          (c.fullname?.firstname || "").toLowerCase().includes(qq) ||
          (c.fullname?.lastname || "").toLowerCase().includes(qq) ||
          (c.email || "").toLowerCase().includes(qq) ||
          (c.vehicle?.type || "").toLowerCase().includes(qq)
      );
    }

    return arr;
  }, [captains, q]);

  // ================= PAGINATION =================
  const pageCount = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageItems = filtered.slice((page - 1) * perPage, page * perPage);

  useEffect(() => {
    if (page > pageCount) setPage(1);
  }, [pageCount]);

  // ================= DELETE CAPTAIN =================
  const deleteCaptain = async (id) => {
    if (!window.confirm("Are you sure you want to delete this captain?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/captains/${id}`);
      setCaptains((prev) => prev.filter((c) => c._id !== id));
      alert("Captain deleted successfully!");
      if (selected?._id === id) setSelected(null);
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete captain!");
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-lime-50">

      {/* ================= SIDEBAR ================= */}
      <aside className="w-64 bg-white shadow-xl border-r border-green-200 p-6 fixed h-screen">
        <h2 className="text-2xl font-bold text-green-700 mb-10">
          E-Saarathi Admin
        </h2>

        <nav className="space-y-5 text-gray-700 font-medium">
          <div
            onClick={() => navigate("/")}
            className="cursor-pointer hover:text-green-700"
          >
            Dashboard
          </div>

          <div
            onClick={() => navigate("/rides")}
            className="cursor-pointer hover:text-green-700"
          >
            Rides
          </div>

          <div className="cursor-pointer text-green-700 font-semibold">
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
            👨‍✈️ Captains Management
          </h1>
          <button className="text-sm font-medium text-green-700 hover:text-green-900">
            Logout
          </button>
        </header>

        {/* ================= CONTENT ================= */}
        <main className="p-8 space-y-6">

          {/* ================= FILTER BAR ================= */}
          <div className="bg-white rounded-xl shadow-md p-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">

            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search name / email / vehicle"
              className="px-3 py-2 border border-green-200 rounded-lg w-full md:w-80 focus:outline-none focus:ring-2 focus:ring-green-300"
            />

            <div className="text-sm text-green-700 font-semibold">
              Total Captains: {filtered.length}
            </div>
          </div>

          {/* ================= TABLE ================= */}
          <div className="bg-white rounded-xl shadow-md overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-green-50 text-green-700">
                  <th className="p-3 text-left">#</th>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Vehicle</th>
                  <th className="p-3 text-left">Plate</th>
                  <th className="p-3 text-left">Rides Completed</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="p-6 text-center text-gray-500">
                      Loading captains...
                    </td>
                  </tr>
                ) : pageItems.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="p-6 text-center text-gray-500">
                      No captains found
                    </td>
                  </tr>
                ) : (
                  pageItems.map((c, idx) => (
                    <tr
                      key={c._id}
                      className="border-t hover:bg-green-50 cursor-pointer transition"
                      onClick={() => setSelected(c)}
                    >
                      <td className="p-3">
                        {(page - 1) * perPage + idx + 1}
                      </td>
                      <td className="p-3 font-medium">
                        {c.fullname?.firstname} {c.fullname?.lastname}
                      </td>
                      <td className="p-3">{c.email}</td>
                      <td className="p-3 capitalize">{c.vehicle?.type}</td>
                      <td className="p-3">{c.vehicle?.plate}</td>
                      <td className="p-3 font-semibold text-green-700">
                        {ridesCountMap[c._id] || 0}
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                          {c.status || "active"}
                        </span>
                      </td>
                      <td className="p-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteCaptain(c._id);
                          }}
                          className="px-3 py-1 text-xs bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                        >
                          Delete
                        </button>
                      </td>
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

      {/* ================= RIGHT PANEL (CAPTAIN DETAILS) ================= */}
      {selected && (
        <div className="w-96 bg-white shadow-xl border-l border-green-200 p-6 fixed right-0 top-0 h-screen overflow-y-auto">
          <h3 className="text-lg font-semibold text-green-700 mb-4">
            Captain Details
          </h3>

          <div className="space-y-3 text-sm">
            <p><b>Name:</b> {selected.fullname?.firstname} {selected.fullname?.lastname}</p>
            <p><b>Email:</b> {selected.email}</p>
            <p><b>Vehicle Type:</b> {selected.vehicle?.type}</p>
            <p><b>Plate:</b> {selected.vehicle?.plate}</p>
            <p><b>Color:</b> {selected.vehicle?.color}</p>
            <p><b>Capacity:</b> {selected.vehicle?.capacity}</p>
            <p><b>Status:</b> {selected.status}</p>
            <p><b>Total Rides:</b> {ridesCountMap[selected._id] || 0}</p>
            <p><b>Location:</b> {selected.location?.lat}, {selected.location?.lng}</p>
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
