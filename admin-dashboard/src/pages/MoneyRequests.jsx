import { useEffect, useState } from "react";
import { Plus, X, Check, Eye, DollarSign, ImageIcon, Pencil, Trash2, Heart, TrendingUp, Users, Clock, Phone, MapPin, Hospital, User, FileText, AlertCircle, CheckCircle2 } from "lucide-react";
import api from "../api/axios";
import toast from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || "http://localhost:5000";

const emptyForm = {
  title: "", description: "", targetAmount: "", category: "Medical",
  patientName: "", hospital: "", contactNumber: "", image: null,
};

const CATEGORY_COLORS = {
  Medical: { bg: 'bg-blue-100', text: 'text-blue-700', icon: '🏥' },
  Surgery: { bg: 'bg-purple-100', text: 'text-purple-700', icon: '⚕️' },
  Cancer: { bg: 'bg-pink-100', text: 'text-pink-700', icon: '🎗️' },
  Accident: { bg: 'bg-orange-100', text: 'text-orange-700', icon: '🚑' },
  Other: { bg: 'bg-gray-100', text: 'text-gray-700', icon: '💝' },
};

export default function MoneyRequests() {
  const [requests, setRequests] = useState([]);
  const [pending, setPending] = useState([]);
  const [tab, setTab] = useState("pending");
  const [showAdd, setShowAdd] = useState(false);
  const [viewScreenshot, setViewScreenshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [editId, setEditId] = useState(null);
  const [viewCase, setViewCase] = useState(null);
  const [viewDonations, setViewDonations] = useState([]);
  const [viewLoading, setViewLoading] = useState(false);

  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    try {
      setLoading(true);
      const [r1, r2] = await Promise.all([
        api.get("/admin/money-requests"),
        api.get("/admin/money-donations/pending"),
      ]);
      setRequests(r1.data.requests || []);
      setPending(r2.data.donations || []);
    } catch (err) {
      console.error("LOAD ERROR:", err.response?.data || err.message);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== "" && v !== undefined) fd.append(k, v);
      });

      if (editId) {
        await api.put(`/admin/money-requests/${editId}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Case updated ✅");
      } else {
        await api.post("/admin/money-requests", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Case created ✅");
      }

      closeModal();
      load();
    } catch (err) {
      console.error("SUBMIT ERROR:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to save case");
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    setShowAdd(false);
    setEditId(null);
    setForm(emptyForm);
  };

  const openEdit = (r) => {
    setEditId(r._id);
    setForm({
      title: r.title || "",
      description: r.description || "",
      targetAmount: r.targetAmount || "",
      category: r.category || "Medical",
      patientName: r.patientName || "",
      hospital: r.hospital || "",
      contactNumber: r.contactNumber || "",
      image: null,
    });
    setShowAdd(true);
  };

  const openView = async (id) => {
    setViewLoading(true);
    setViewCase({});
    try {
      const res = await api.get(`/admin/money-requests/${id}`);
      setViewCase(res.data.case);
      setViewDonations(res.data.donations || []);
    } catch (err) {
      console.error("VIEW ERROR:", err.response?.data || err.message);
      toast.error("Failed to load case");
      setViewCase(null);
    } finally {
      setViewLoading(false);
    }
  };

  const deleteCase = async (id) => {
    if (!confirm("Delete this case permanently? This cannot be undone.")) return;
    try {
      await api.delete(`/admin/money-requests/${id}`);
      toast.success("Case deleted 🗑️");
      load();
    } catch (err) {
      console.error("DELETE ERROR:", err.response?.data || err.message);
      toast.error("Failed to delete");
    }
  };

  const approve = async (id) => {
    if (!confirm("Approve this donation?")) return;
    try {
      await api.put(`/admin/money-donations/${id}/approve`);
      toast.success("Donation approved ✅");
      load();
    } catch (err) {
      console.error("APPROVE ERROR:", err.response?.data || err.message);
      toast.error("Failed");
    }
  };

  const reject = async (id) => {
    const reason = prompt("Rejection reason:");
    if (!reason) return;
    try {
      await api.put(`/admin/money-donations/${id}/reject`, { reason });
      toast.success("Donation rejected");
      load();
    } catch (err) {
      console.error("REJECT ERROR:", err.response?.data || err.message);
      toast.error("Failed");
    }
  };

  const totalRaised = requests.reduce((sum, r) => sum + (r.raisedAmount || 0), 0);
  const totalTarget = requests.reduce((sum, r) => sum + (r.targetAmount || 0), 0);
  const activeCases = requests.filter(r => r.status === 'active' || !r.status).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Money Requests</h1>
          <p className="text-gray-500 mt-1">
            Manage charity cases and verify donor payments
          </p>
        </div>
        <button
          onClick={() => { setForm(emptyForm); setEditId(null); setShowAdd(true); }}
          className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 shadow-lg shadow-emerald-200 transition-all hover:scale-105"
        >
          <Plus className="w-5 h-5" /> Add New Case
        </button>
      </div>

      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setTab("pending")}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            tab === "pending"
              ? "border-amber-500 text-amber-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <Clock className="w-4 h-4" />
          Pending Donations
          {pending.length > 0 && (
            <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {pending.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("cases")}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            tab === "cases"
              ? "border-emerald-500 text-emerald-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <Heart className="w-4 h-4" />
          All Cases
          {requests.length > 0 && (
            <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {requests.length}
            </span>
          )}
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600" />
        </div>
      ) : tab === "pending" ? (
        pending.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <CheckCircle2 className="w-16 h-16 mx-auto text-gray-300" />
            <p className="text-gray-500 mt-4 font-medium">All caught up!</p>
            <p className="text-gray-400 text-sm mt-1">No pending donations to review</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {pending.map((p) => (
              <div
                key={p._id}
                className="bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-400" />
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <User className="w-6 h-6 text-amber-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-gray-800">{p.user?.name || p.donorName}</h3>
                            <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                              Pending
                            </span>
                          </div>
                          {p.user?.email && (
                            <p className="text-xs text-gray-500">{p.user.email}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-emerald-600">
                            Rs {p.amount?.toLocaleString()}
                          </p>
                          <p className="text-xs text-gray-400">Donation Amount</p>
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="bg-gray-50 rounded-lg px-3 py-2">
                          <p className="text-xs text-gray-400 mb-0.5">For Case</p>
                          <p className="text-sm font-medium text-gray-700 truncate">
                            {p.caseId?.patientName || p.patientName || "—"}
                          </p>
                        </div>
                        <div className="bg-gray-50 rounded-lg px-3 py-2">
                          <p className="text-xs text-gray-400 mb-0.5">Transaction ID</p>
                          <p className="text-sm font-mono text-gray-700 truncate">
                            {p.transactionId}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex gap-2 flex-wrap">
                        {p.screenshotUrl && (
                          <button
                            onClick={() => setViewScreenshot(`${API_URL}${p.screenshotUrl}`)}
                            className="flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            <ImageIcon className="w-4 h-4" />
                            View Screenshot
                          </button>
                        )}
                        <button
                          onClick={() => approve(p._id)}
                          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors ml-auto"
                        >
                          <Check className="w-4 h-4" /> Approve
                        </button>
                        <button
                          onClick={() => reject(p._id)}
                          className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                        >
                          <X className="w-4 h-4" /> Reject
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        requests.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <DollarSign className="w-16 h-16 mx-auto text-gray-300" />
            <p className="text-gray-500 mt-4 font-medium">No cases yet</p>
            <p className="text-gray-400 text-sm mt-1">Click "Add New Case" to create your first case</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {requests.map((r) => {
              const raised = r.raisedAmount || 0;
              const target = r.targetAmount || 1;
              const pct = Math.min((raised / target) * 100, 100);
              const catStyle = CATEGORY_COLORS[r.category] || CATEGORY_COLORS.Other;
              const isComplete = pct >= 100;

              return (
                <div
                  key={r._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1 group"
                >
                  <div className="relative h-44 bg-gradient-to-br from-emerald-50 to-teal-50 overflow-hidden">
                    {r.image ? (
                      <img
                        src={`${API_URL}/uploads/money/${r.image}`}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Heart className="w-16 h-16 text-emerald-200" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className={`inline-flex items-center gap-1 ${catStyle.bg} ${catStyle.text} text-xs px-2.5 py-1 rounded-full font-semibold shadow-sm backdrop-blur-sm`}>
                        <span>{catStyle.icon}</span>
                        {r.category}
                      </span>
                    </div>
                    {isComplete && (
                      <div className="absolute top-3 right-3">
                        <span className="inline-flex items-center gap-1 bg-emerald-500 text-white text-xs px-2.5 py-1 rounded-full font-semibold shadow-sm">
                          <CheckCircle2 className="w-3 h-3" />
                          Funded
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <h3 className="font-bold text-gray-800 text-lg line-clamp-1">
                      {r.title || r.patientName}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2 min-h-[40px]">
                      {r.description || r.impact || 'No description available'}
                    </p>
                    <div className="mt-3 space-y-1.5">
                      {r.patientName && (
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <User className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                          <span className="truncate">{r.patientName}</span>
                        </div>
                      )}
                      {r.hospital && (
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <Hospital className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                          <span className="truncate">{r.hospital}</span>
                        </div>
                      )}
                    </div>
                    <div className="mt-4">
                      <div className="flex justify-between items-baseline mb-1.5">
                        <span className="text-xs text-gray-500">Progress</span>
                        <span className="text-xs font-bold text-emerald-600">
                          {pct.toFixed(0)}%
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            isComplete
                              ? 'bg-gradient-to-r from-emerald-500 to-green-500'
                              : 'bg-gradient-to-r from-emerald-400 to-teal-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex justify-between mt-1.5">
                        <span className="text-xs text-gray-400">
                          Rs {raised.toLocaleString()}
                        </span>
                        <span className="text-xs text-gray-400">
                          of Rs {target.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => openView(r._id)}
                        className="flex-1 flex items-center justify-center gap-1 bg-blue-50 text-blue-600 hover:bg-blue-100 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        <Eye className="w-4 h-4" /> View
                      </button>
                      <button
                        onClick={() => openEdit(r)}
                        className="flex-1 flex items-center justify-center gap-1 bg-amber-50 text-amber-600 hover:bg-amber-100 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        <Pencil className="w-4 h-4" /> Edit
                      </button>
                      <button
                        onClick={() => deleteCase(r._id)}
                        className="flex-1 flex items-center justify-center gap-1 bg-red-50 text-red-600 hover:bg-red-100 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        <Trash2 className="w-4 h-4" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-6 flex justify-between items-center sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  {editId ? <Pencil className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{editId ? "Edit Case" : "Create New Case"}</h2>
                  <p className="text-emerald-100 text-xs mt-0.5">
                    {editId ? "Update case information" : "Add a new charity case to the platform"}
                  </p>
                </div>
              </div>
              <button
                onClick={closeModal}
                className="w-9 h-9 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submit} className="p-6 space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                  Case Title <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  placeholder="e.g., Help Ahmed fight cancer"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 outline-none transition-all"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows="4"
                  placeholder="Detailed description of the case..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 outline-none resize-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                    Target Amount (Rs) <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    type="number"
                    placeholder="500000"
                    value={form.targetAmount}
                    onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 outline-none transition-all bg-white"
                  >
                    <option>Medical</option>
                    <option>Surgery</option>
                    <option>Cancer</option>
                    <option>Accident</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                    Patient Name
                  </label>
                  <input
                    placeholder="Patient's full name"
                    value={form.patientName}
                    onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                    Hospital
                  </label>
                  <input
                    placeholder="Hospital name"
                    value={form.hospital}
                    onChange={(e) => setForm({ ...form, hospital: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                  Contact Number
                </label>
                <input
                  placeholder="03XX-XXXXXXX"
                  value={form.contactNumber}
                  onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 outline-none transition-all"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                  Case Image {editId && <span className="text-gray-400 font-normal text-xs">(leave empty to keep current)</span>}
                </label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 hover:border-emerald-400 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setForm({ ...form, image: e.target.files[0] })}
                    className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-3.5 rounded-xl font-semibold disabled:opacity-60 transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    Saving...
                  </>
                ) : (
                  <>
                    {editId ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                    {editId ? "Update Case" : "Create Case"}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {viewCase && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setViewCase(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-6 flex justify-between items-center sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Case Details</h2>
                  <p className="text-blue-100 text-xs mt-0.5">Full information and donation history</p>
                </div>
              </div>
              <button
                onClick={() => setViewCase(null)}
                className="w-9 h-9 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {viewLoading ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
              </div>
            ) : (
              <div className="p-6 space-y-5">
                {viewCase.image && (
                  <img
                    src={`${API_URL}/uploads/money/${viewCase.image}`}
                    alt=""
                    className="w-full h-56 object-cover rounded-xl"
                  />
                )}

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`inline-flex items-center gap-1 ${CATEGORY_COLORS[viewCase.category]?.bg || 'bg-gray-100'} ${CATEGORY_COLORS[viewCase.category]?.text || 'text-gray-700'} text-xs px-2.5 py-1 rounded-full font-semibold`}>
                      <span>{CATEGORY_COLORS[viewCase.category]?.icon || '💝'}</span>
                      {viewCase.category}
                    </span>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold capitalize ${
                      viewCase.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {viewCase.status || 'Active'}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800">
                    {viewCase.title || viewCase.patientName}
                  </h3>
                  <p className="text-gray-600 mt-2">{viewCase.description}</p>
                </div>

                <div className="bg-emerald-50 rounded-xl p-4">
                  <div className="flex justify-between items-baseline mb-2">
                    <span className="text-sm text-gray-600">Funding Progress</span>
                    <span className="text-sm font-bold text-emerald-600">
                      {Math.min(((viewCase.raisedAmount || 0) / (viewCase.targetAmount || 1)) * 100, 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-3 bg-white rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-all duration-500"
                      style={{ width: `${Math.min(((viewCase.raisedAmount || 0) / (viewCase.targetAmount || 1)) * 100, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-2">
                    <span className="text-xs text-gray-500">
                      Rs {(viewCase.raisedAmount || 0).toLocaleString()} raised
                    </span>
                    <span className="text-xs text-gray-500">
                      Goal: Rs {(viewCase.targetAmount || 0).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {viewCase.patientName && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                        <User className="w-3 h-3" /> Patient
                      </p>
                      <p className="font-semibold text-gray-800 text-sm">{viewCase.patientName}</p>
                    </div>
                  )}
                  {viewCase.hospital && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                        <Hospital className="w-3 h-3" /> Hospital
                      </p>
                      <p className="font-semibold text-gray-800 text-sm">{viewCase.hospital}</p>
                    </div>
                  )}
                  {viewCase.contactNumber && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                        <Phone className="w-3 h-3" /> Contact
                      </p>
                      <p className="font-semibold text-gray-800 text-sm">{viewCase.contactNumber}</p>
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-600" />
                    Donations ({viewDonations.length})
                  </h4>
                  {viewDonations.length === 0 ? (
                    <div className="bg-gray-50 rounded-xl p-6 text-center">
                      <p className="text-gray-400 text-sm">No donations yet</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {viewDonations.map((d) => (
                        <div
                          key={d._id}
                          className="flex justify-between items-center bg-gray-50 rounded-lg px-4 py-3 hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <User className="w-4 h-4 text-emerald-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-800 text-sm">
                                {d.user?.name || "Anonymous"}
                              </p>
                              <p className="text-xs text-gray-400 font-mono">{d.transactionId}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-emerald-600">
                              Rs {d.amount?.toLocaleString()}
                            </p>
                            <span className={`text-xs capitalize font-medium ${
                              d.status === "approved"
                                ? "text-emerald-600"
                                : d.status === "rejected"
                                ? "text-red-500"
                                : "text-amber-500"
                            }`}>
                              {d.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {viewScreenshot && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setViewScreenshot(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <button
              onClick={() => setViewScreenshot(null)}
              className="absolute -top-12 right-0 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
            <img
              src={viewScreenshot}
              alt="Payment Screenshot"
              className="max-w-full max-h-[90vh] rounded-xl shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}