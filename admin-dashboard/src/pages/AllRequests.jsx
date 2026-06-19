import { useEffect, useState } from "react";
import { Droplet, Heart, DollarSign } from "lucide-react";
import api from "../api/axios";
import toast from "react-hot-toast";

export default function AllRequests() {
  const [data, setData] = useState({ blood: [], organ: [], money: [] });
  const [tab, setTab] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/admin/all-requests");
        setData({ blood: data.blood || [], organ: data.organ || [], money: data.money || [] });
      } catch { toast.error("Failed to load"); }
      finally { setLoading(false); }
    })();
  }, []);

  const tabs = [
    { id: "all", label: "All", count: data.blood.length + data.organ.length + data.money.length },
    { id: "blood", label: "Blood", count: data.blood.length, icon: Droplet, color: "text-red-600" },
    { id: "organ", label: "Organ", count: data.organ.length, icon: Heart, color: "text-pink-600" },
    { id: "money", label: "Money", count: data.money.length, icon: DollarSign, color: "text-emerald-600" },
  ];

  const renderRow = (item, type) => (
    <tr key={`${type}-${item._id}`} className="border-t border-gray-100 hover:bg-gray-50">
      <td className="p-4">
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
          type === "blood" ? "bg-red-50 text-red-700" :
          type === "organ" ? "bg-pink-50 text-pink-700" : "bg-emerald-50 text-emerald-700"
        }`}>{type.toUpperCase()}</span>
      </td>
      <td className="p-4 font-medium">{item.patientName || item.title}</td>
      <td className="p-4 text-gray-600">{item.bloodGroup || item.organ || item.category || "—"}</td>
      <td className="p-4 text-sm text-gray-500">{item.hospital || item.location || "—"}</td>
      <td className="p-4">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          item.urgency === "critical" ? "bg-red-100 text-red-700" :
          item.urgency === "high" ? "bg-orange-100 text-orange-700" : "bg-blue-100 text-blue-700"
        }`}>{item.urgency || "normal"}</span>
      </td>
      <td className="p-4 text-sm text-gray-500">{new Date(item.createdAt).toLocaleDateString()}</td>
    </tr>
  );

  const filtered = tab === "all"
    ? [...data.blood.map(b => ["blood", b]), ...data.organ.map(o => ["organ", o]), ...data.money.map(m => ["money", m])]
    : data[tab].map(i => [tab, i]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">All Active Requests</h1>
        <p className="text-gray-500 mt-1">Unified view across all donation types</p>
      </div>

      <div className="flex gap-2 bg-white p-1 rounded-xl border border-gray-100 w-fit overflow-x-auto">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`px-5 py-2 rounded-lg font-medium text-sm whitespace-nowrap ${tab === t.id ? "bg-emerald-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}>
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600" /></div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase">Type</th>
                <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase">Patient/Title</th>
                <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase">Detail</th>
                <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase">Hospital/Location</th>
                <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase">Urgency</th>
                <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase">Created</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(([type, item]) => renderRow(item, type))}
              {filtered.length === 0 && <tr><td colSpan="6" className="p-8 text-center text-gray-400">No requests found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}