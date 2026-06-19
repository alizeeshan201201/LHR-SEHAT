import { useEffect, useState } from "react";
import {
  Check,
  X,
  Eye,
  Trash2,
  Droplet,
  Clock,
  CheckCircle2,
  User,
  Phone,
  Hospital,
  FileText,
  AlertCircle,
  Heart,
  Activity,
  Mail,
  Shield,
} from "lucide-react";
import api from "../api/axios";
import toast from "react-hot-toast";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

const BASE_URL = API_URL.replace("/api", "");

const BLOOD_GROUP_COLORS = {
  'A+': 'bg-red-100 text-red-700',
  'A-': 'bg-red-100 text-red-700',
  'B+': 'bg-blue-100 text-blue-700',
  'B-': 'bg-blue-100 text-blue-700',
  'AB+': 'bg-purple-100 text-purple-700',
  'AB-': 'bg-purple-100 text-purple-700',
  'O+': 'bg-green-100 text-green-700',
  'O-': 'bg-green-100 text-green-700',
};

export default function BloodApprovals() {
  const [donations, setDonations] = useState([]);
  const [approved, setApproved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("pending");
  const [selected, setSelected] = useState(null);

  const loadPending = async () => {
    try {
      const { data } = await api.get("/admin/blood-donations/pending");
      setDonations(data.pending || []);
    } catch (err) {
      console.error("Load pending error:", err);
      toast.error("Failed to load");
    }
  };

  const loadApproved = async () => {
    try {
      const { data } = await api.get("/admin/blood-donations/approved");
      setApproved(data.approved || []);
    } catch (err) {
      console.error("Load approved error:", err);
      toast.error("Failed to load approved donations");
    }
  };

  const loadAll = async () => {
    try {
      setLoading(true);
      await Promise.all([loadPending(), loadApproved()]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const verify = async (requestId, donorId) => {
    if (!window.confirm("Verify this blood donation?")) return;
    try {
      await api.put(`/admin/blood-donations/${requestId}/${donorId}/verify`);
      toast.success("✅ Blood donation verified!");
      loadAll();
    } catch {
      toast.error("Failed");
    }
  };

  const reject = async (requestId, donorId) => {
    const reason = prompt("Rejection reason:");
    if (!reason) return;
    try {
      await api.put(
        `/admin/blood-donations/${requestId}/${donorId}/reject`,
        { reason }
      );
      toast.success("Donation rejected");
      loadAll();
    } catch {
      toast.error("Failed");
    }
  };

  const deleteDonation = async (requestId, donorId) => {
    if (!window.confirm("Delete this donation?")) return;
    try {
      await api.delete(`/admin/blood-donations/${requestId}/${donorId}`);
      toast.success("Donation deleted");
      loadAll();
    } catch {
      toast.error("Failed");
    }
  };

  const closeModal = () => setSelected(null);

  const proofUrl = (path) => {
    if (!path) return null;
    if (path.startsWith("data:image")) return path;
    if (path.startsWith("http")) return path;
    return `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  };

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Blood Donation Approvals</h1>
          <p className="text-gray-500 mt-1">
            Verify donor proofs and manage approved blood donations
          </p>
        </div>
        <div className="flex gap-3">
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 text-center">
            <p className="text-2xl font-bold text-amber-600">{donations.length}</p>
            <p className="text-xs text-amber-500 font-medium">Pending</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2 text-center">
            <p className="text-2xl font-bold text-emerald-600">{approved.length}</p>
            <p className="text-xs text-emerald-500 font-medium">Approved</p>
          </div>
        </div>
      </div>

      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("pending")}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "pending"
              ? "border-amber-500 text-amber-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <Clock className="w-4 h-4" />
          Pending Review
          {donations.length > 0 && (
            <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {donations.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("approved")}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === "approved"
              ? "border-emerald-500 text-emerald-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          Approved Donations
          {approved.length > 0 && (
            <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {approved.length}
            </span>
          )}
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600" />
        </div>
      ) : activeTab === "pending" ? (

        donations.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <CheckCircle2 className="w-16 h-16 mx-auto text-gray-300" />
            <p className="text-gray-500 mt-4 font-medium">All caught up!</p>
            <p className="text-gray-400 text-sm mt-1">No pending blood donations to review</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {donations.map((d) => (
              <div
                key={`${d.requestId}-${d.donorId}`}
                className="bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-400" />
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4 flex-wrap">

                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Droplet className="w-6 h-6 text-red-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="font-bold text-gray-800">{d.donor?.name}</h3>
                          <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                            Pending Review
                          </span>
                        </div>
                        {(d.donor?.phone || d.donor?.email) && (
                          <div className="flex items-center gap-1 text-sm text-gray-500 mb-2">
                            <Phone className="w-3 h-3" />
                            <span className="truncate">{d.donor?.phone || d.donor?.email}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-3 py-1 rounded-full text-sm font-bold ${BLOOD_GROUP_COLORS[d.bloodGroup] || 'bg-red-50 text-red-700'}`}>
                            🩸 {d.bloodGroup}
                          </span>
                          {d.unitsNeeded && (
                            <span className="bg-purple-100 text-purple-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                              {d.unitsNeeded} unit{d.unitsNeeded > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => setSelected(d)}
                        className="flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </button>
                      <button
                        onClick={() => verify(d.requestId, d.donorId)}
                        className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
                      >
                        <Check className="w-4 h-4" />
                        Verify
                      </button>
                      <button
                        onClick={() => reject(d.requestId, d.donorId)}
                        className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
                      >
                        <X className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="bg-gray-50 rounded-lg px-3 py-2">
                      <p className="text-xs text-gray-400 mb-0.5 flex items-center gap-1">
                        <User className="w-3 h-3" /> Patient
                      </p>
                      <p className="text-sm font-medium text-gray-700 truncate">
                        {d.patientName || '—'}
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-lg px-3 py-2">
                      <p className="text-xs text-gray-400 mb-0.5 flex items-center gap-1">
                        <Hospital className="w-3 h-3" /> Hospital
                      </p>
                      <p className="text-sm font-medium text-gray-700 truncate">
                        {d.hospital || '—'}
                      </p>
                    </div>
                  </div>

                  {d.proofImage && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <p className="text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        Donation Proof Submitted
                      </p>
                      <img
                        src={proofUrl(d.proofImage)}
                        alt="Donation Proof"
                        className="w-24 h-24 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => setSelected(d)}
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (

        approved.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <Droplet className="w-16 h-16 mx-auto text-gray-300" />
            <p className="text-gray-500 mt-4 font-medium">No approved donations yet</p>
            <p className="text-gray-400 text-sm mt-1">Verified donations will appear here</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wide">Donor</th>
                  <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wide">Blood</th>
                  <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wide">Patient</th>
                  <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wide">Hospital</th>
                  <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wide">Status</th>
                  <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {approved.map((d) => (
                  <tr
                    key={`${d.requestId}-${d.donorId}`}
                    className="hover:bg-gray-50 transition-colors"
                  >

                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800 text-sm">{d.donor?.name}</p>
                          <p className="text-xs text-gray-400">
                            {d.donor?.phone || d.donor?.email || '—'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${BLOOD_GROUP_COLORS[d.bloodGroup] || 'bg-red-50 text-red-700'}`}>
                        🩸 {d.bloodGroup}
                      </span>
                      {d.unitsNeeded && (
                        <p className="text-xs text-gray-400 mt-1">
                          {d.unitsNeeded} unit{d.unitsNeeded > 1 ? 's' : ''}
                        </p>
                      )}
                    </td>

                    <td className="p-4">
                      <p className="text-sm font-medium text-gray-700">
                        {d.patientName || '—'}
                      </p>
                    </td>

                    <td className="p-4">
                      <p className="text-sm text-gray-600">
                        {d.hospital || '—'}
                      </p>
                    </td>

                    <td className="p-4">
                      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full text-xs font-semibold">
                        <Shield className="w-3 h-3" />
                        Verified
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelected(d)}
                          className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteDonation(d.requestId, d.donorId)}
                          className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {selected && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="bg-gradient-to-r from-red-500 to-pink-600 text-white p-6 flex justify-between items-center sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Droplet className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Blood Donation Details</h2>
                  <p className="text-red-100 text-xs mt-0.5">
                    Review donor info and verify proof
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

            <div className="p-6 space-y-5">

              {selected.proofImage ? (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gray-600" />
                    Donation Proof
                  </h3>
                  <a
                    href={proofUrl(selected.proofImage)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src={proofUrl(selected.proofImage)}
                      alt="Donation Proof"
                      className="w-full h-56 object-cover rounded-xl border border-gray-200 hover:opacity-90 transition-opacity cursor-pointer"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </a>
                  <p className="text-xs text-gray-400 mt-2 text-center">Click image to view full size</p>
                </div>
              ) : (
                <div className="bg-gray-50 rounded-xl p-8 text-center border border-dashed border-gray-300">
                  <AlertCircle className="w-12 h-12 mx-auto text-gray-300" />
                  <p className="text-gray-400 text-sm mt-2">No proof image uploaded</p>
                </div>
              )}

              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${BLOOD_GROUP_COLORS[selected.bloodGroup] || 'bg-red-50 text-red-700'}`}>
                  🩸 {selected.bloodGroup}
                </span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                  selected.status === 'approved' || selected.status === 'verified'
                    ? 'bg-emerald-100 text-emerald-700'
                    : selected.status === 'rejected'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-amber-100 text-amber-700'
                }`}>
                  {selected.status || 'pending'}
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-800">
                  Blood donation for {selected.patientName || "Patient"}
                </h3>
                <p className="text-gray-600 mt-2">
                  <span className="font-semibold">{selected.donor?.name || "A donor"}</span> has pledged{" "}
                  <span className="font-semibold text-red-600">
                    {selected.unitsNeeded || 1} unit{selected.unitsNeeded > 1 ? "s" : ""}
                  </span>{" "}
                  of <span className="font-semibold text-red-600">{selected.bloodGroup}</span> blood for{" "}
                  <span className="font-semibold">{selected.patientName || "—"}</span> at{" "}
                  <span className="font-semibold">{selected.hospital || "—"}</span>.
                </p>
              </div>

              <div className="bg-red-50 rounded-xl p-4">
                <h3 className="font-semibold text-red-800 mb-3 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Donor Information
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <User className="w-3 h-3" /> Name
                    </p>
                    <p className="font-semibold text-gray-800 mt-0.5">{selected.donor?.name || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Phone className="w-3 h-3" /> Phone
                    </p>
                    <p className="font-semibold text-gray-800 mt-0.5">{selected.donor?.phone || '—'}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Mail className="w-3 h-3" /> Email
                    </p>
                    <p className="font-semibold text-gray-800 mt-0.5 break-all">{selected.donor?.email || '—'}</p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-xl p-4">
                <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                  <Heart className="w-4 h-4" />
                  Donation Details
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <User className="w-3 h-3" /> Patient
                    </p>
                    <p className="font-semibold text-gray-800 mt-0.5">{selected.patientName || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Droplet className="w-3 h-3" /> Blood Group
                    </p>
                    <p className="font-bold text-red-600 mt-0.5 text-lg">{selected.bloodGroup || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Hospital className="w-3 h-3" /> Hospital
                    </p>
                    <p className="font-semibold text-gray-800 mt-0.5">{selected.hospital || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Activity className="w-3 h-3" /> Units Needed
                    </p>
                    <p className="font-semibold text-gray-800 mt-0.5">
                      {selected.unitsNeeded || '—'} unit{selected.unitsNeeded > 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-gray-600" />
                  Donation Summary
                </h4>
                <div className="flex justify-between items-center bg-white rounded-lg px-4 py-3 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Droplet className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">
                        {selected.donor?.name || "Anonymous"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {selected.donor?.email || selected.donor?.phone || "—"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-red-600 text-lg">
                      {selected.unitsNeeded || 1} unit{selected.unitsNeeded > 1 ? "s" : ""}
                    </p>
                    <span
                      className={`text-xs capitalize font-semibold ${
                        selected.status === "approved" || selected.status === "verified"
                          ? "text-emerald-600"
                          : selected.status === "rejected"
                          ? "text-red-500"
                          : "text-amber-500"
                      }`}
                    >
                      {selected.status || "pending"}
                    </span>
                  </div>
                </div>
              </div>

              {activeTab === "pending" && (
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      reject(selected.requestId, selected.donorId);
                      closeModal();
                    }}
                    className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-semibold transition-colors"
                  >
                    <X className="w-5 h-5" />
                    Reject
                  </button>
                  <button
                    onClick={() => {
                      verify(selected.requestId, selected.donorId);
                      closeModal();
                    }}
                    className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold transition-colors"
                  >
                    <Check className="w-5 h-5" />
                    Verify Donation
                  </button>
                </div>
              )}

              {activeTab === "approved" && (
                <button
                  onClick={closeModal}
                  className="w-full py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}