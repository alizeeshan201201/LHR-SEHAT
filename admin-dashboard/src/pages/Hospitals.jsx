import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, X, MapPin, Phone, Bed } from "lucide-react";
import api from "../api/axios";
import toast from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const HOSPITAL_TYPES = ["government", "private", "trust", "charity", "clinic"];

const LAHORE_AREAS = [
  "Gulberg", "DHA Phase 1", "DHA Phase 2", "DHA Phase 3", "DHA Phase 4",
  "DHA Phase 5", "DHA Phase 6", "DHA Phase 7", "DHA Phase 8", "Model Town",
  "Johar Town", "Bahria Town", "Garden Town", "Faisal Town", "Iqbal Town",
  "Township", "Cantt", "Mall Road", "Anarkali", "Old City (Androon Sheher)",
  "Shadman", "Ichhra", "Mozang", "Wahdat Road", "Multan Road", "Ferozpur Road",
  "GT Road", "Bedian Road", "Raiwind Road", "Jail Road", "Main Boulevard",
  "Wapda Town", "Valencia", "EME Society", "Askari 9", "Askari 10", "Askari 11",
  "Cavalry Ground", "Sarfaraz Rafiqui Road", "Gulshan-e-Ravi", "Shahdara",
  "Shalimar", "Mughalpura", "Baghbanpura", "Harbanspura", "Kot Lakhpat",
  "Kahna", "Samnabad", "Samanabad", "Dharampura", "Nawankot", "Lake City",
  "Paragon City", "Khayaban-e-Amin", "Sui Gas Society", "PCSIR",
  "Punjab University (New Campus)", "Thokar Niaz Baig", "Ring Road", "Other",
];

const initial = {
  name: "",
  address: "",
  area: "Gulberg",          
  phone: "",
  type: "private",          
  specialties: "",          
  bedsAvailable: "",        
  hasEmergency: true,       
  latitude: "",
  longitude: "",
  image: null,
};

export default function Hospitals() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initial);

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/admin/hospitals");
      setList(data.hospitals || []);
    } catch {
      toast.error("Failed to load hospitals");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm(initial); setModal(true); };

  const openEdit = (h) => {
    setEditing(h);
    setForm({
      name: h.name || "",
      address: h.address || "",
      area: h.area || "Gulberg",
      phone: h.phone || "",
      type: h.type || "private",
      specialties: (h.specialties || []).join(", "),
      bedsAvailable: h.bedsAvailable || "",
      hasEmergency: h.hasEmergency ?? true,
      latitude: h.location?.coordinates?.[1] || "",
      longitude: h.location?.coordinates?.[0] || "",
      image: null,
    });
    setModal(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== "" && v !== undefined) fd.append(k, v);
      });

      if (editing) {
        await api.put(`/admin/hospitals/${editing._id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Hospital updated ✅");
      } else {
        await api.post("/admin/hospitals", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Hospital added ✅");
      }
      setModal(false);
      load();
    } catch (err) {
      console.error("HOSPITAL SAVE ERROR:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const del = async (id) => {
    if (!confirm("Delete this hospital permanently?")) return;
    try {
      await api.delete(`/admin/hospitals/${id}`);
      toast.success("Deleted");
      load();
    } catch {
      toast.error("Failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Hospitals</h1>
          <p className="text-gray-500 mt-1">{list.length} hospital(s)</p>
        </div>
        <button onClick={openAdd} className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 shadow-md">
          <Plus className="w-5 h-5" /> Add Hospital
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((h) => (
            <div key={h._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
              {h.image ? (
                <img src={`${API_URL}${h.image}`} alt="" className="w-full h-40 object-cover" />
              ) : (
                <div className="w-full h-40 bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center">
                  <MapPin className="w-12 h-12 text-emerald-500" />
                </div>
              )}
              <div className="p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-gray-800">{h.name}</h3>
                    <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full capitalize">{h.type}</span>
                  </div>
                  {h.hasEmergency && <span className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded-full font-medium">24/7</span>}
                </div>
                <div className="mt-3 space-y-1 text-sm text-gray-600">
                  <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{h.area} — {h.address}</p>
                  <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />{h.phone}</p>
                  <p className="flex items-center gap-1.5"><Bed className="w-3.5 h-3.5" />{h.bedsAvailable || "—"} beds</p>
                </div>
                <div className="flex gap-2 mt-4">
                  <button onClick={() => openEdit(h)} className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1">
                    <Edit2 className="w-4 h-4" /> Edit
                  </button>
                  <button onClick={() => del(h._id)} className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1">
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {list.length === 0 && <div className="col-span-full text-center py-20 text-gray-400">No hospitals yet</div>}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-6 flex justify-between items-center">
              <h2 className="text-xl font-bold">{editing ? "Edit Hospital" : "Add Hospital"}</h2>
              <button onClick={() => setModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={submit} className="p-6 space-y-4">
              <input required placeholder="Hospital Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
              <input required placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />

              <div className="grid grid-cols-2 gap-4">
                <select required value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none">
                  {LAHORE_AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>

                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none capitalize">
                  {HOSPITAL_TYPES.map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
                </select>
              </div>

              <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />

              <input placeholder="Specialties (comma separated, e.g. Cardiology, Oncology)" value={form.specialties} onChange={(e) => setForm({ ...form, specialties: e.target.value })} className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />

              <div className="grid grid-cols-3 gap-4">
                <input type="number" placeholder="Beds" value={form.bedsAvailable} onChange={(e) => setForm({ ...form, bedsAvailable: e.target.value })} className="px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                <input type="number" step="any" placeholder="Latitude" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} className="px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                <input type="number" step="any" placeholder="Longitude" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} className="px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.hasEmergency} onChange={(e) => setForm({ ...form, hasEmergency: e.target.checked })} className="w-4 h-4 accent-emerald-600" />
                <span className="text-sm font-medium text-gray-700">24/7 Emergency Services</span>
              </label>

              <div>
                <label className="text-sm font-medium text-gray-700">Hospital Image</label>
                <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, image: e.target.files[0] })} className="w-full mt-1 text-sm" />
              </div>

              <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-3 rounded-xl font-medium">
                {editing ? "Update Hospital" : "Add Hospital"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}