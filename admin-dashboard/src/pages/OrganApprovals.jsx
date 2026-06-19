import { useEffect, useState } from "react";
import { Check, X, Heart, Eye, Clock, User, Phone, FileText, Trash2, CheckCircle, Shield } from "lucide-react";
import api from "../api/axios";
import toast from "react-hot-toast";

const ORGAN_NAMES = {
  one_kidney: 'One Kidney', partial_liver: 'Partial Liver', bone_marrow: 'Bone Marrow',
  heart: 'Heart', both_kidneys: 'Both Kidneys', lungs: 'Lungs',
  corneas: 'Corneas', liver: 'Liver', pancreas: 'Pancreas',
};

export default function OrganApprovals() {
  const [pendingPledges, setPendingPledges] = useState([]);
  const [loadingPending, setLoadingPending] = useState(true);
  const [approvedDonations, setApprovedDonations] = useState([]);
  const [loadingApproved, setLoadingApproved] = useState(true);
  const [selectedPledge, setSelectedPledge] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [activeTab, setActiveTab] = useState('pending');

  const loadPending = async () => {
    try {
      setLoadingPending(true);
      const { data } = await api.get("/organs/admin/pending-pledges");
      setPendingPledges(data.pending || []);
    } catch {
      toast.error("Failed to load pending pledges");
    } finally {
      setLoadingPending(false);
    }
  };

  const loadApproved = async () => {
    try {
      setLoadingApproved(true);
      const { data } = await api.get("/organs/admin/approved-donations");
      setApprovedDonations(data.approved || []);
    } catch {
      try {
        const { data } = await api.get("/organs/admin/pending-verifications");
        setApprovedDonations(data.pending || []);
      } catch {
        setApprovedDonations([]);
      }
    } finally {
      setLoadingApproved(false);
    }
  };

  useEffect(() => {
    loadPending();
    loadApproved();
  }, []);

  const openModal = (pledge) => {
    setSelectedPledge(pledge);
    setAdminNotes('');
    setShowModal(true);
  };

  const handleApprove = async () => {
    if (!selectedPledge) return;
    setActionLoading(true);
    try {
      await api.put(
        `/organs/admin/review-pledge/${selectedPledge.requestId}/${selectedPledge.respondentId}`,
        { action: 'approve', adminNotes }
      );
      toast.success("✅ Pledge Approved! Donor will be notified.");
      setShowModal(false);
      setSelectedPledge(null);
      loadPending();
      loadApproved();
    } catch {
      toast.error("Failed to approve");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedPledge) return;
    if (!adminNotes.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }
    setActionLoading(true);
    try {
      await api.put(
        `/organs/admin/review-pledge/${selectedPledge.requestId}/${selectedPledge.respondentId}`,
        { action: 'reject', adminNotes }
      );
      toast.success("Pledge rejected. Donor will be notified.");
      setShowModal(false);
      setSelectedPledge(null);
      loadPending();
    } catch {
      toast.error("Failed to reject");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (entryId) => {
    if (!confirm("Are you sure you want to delete this organ donation record?")) return;
    try {
      await api.put(`/organs/cancel/${entryId}`);
      toast.success("Record deleted successfully");
      loadApproved();
    } catch {
      toast.error("Failed to delete");
    }
  };

  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-PK', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Organ Donation Approvals</h1>
          <p className="text-gray-500 mt-1">
            Review doctor reports and manage approved organ donations
          </p>
        </div>
        <div className="flex gap-3">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-2 text-center">
            <p className="text-2xl font-bold text-yellow-600">{pendingPledges.length}</p>
            <p className="text-xs text-yellow-500 font-medium">Pending Review</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-2 text-center">
            <p className="text-2xl font-bold text-green-600">{approvedDonations.length}</p>
            <p className="text-xs text-green-500 font-medium">Approved</p>
          </div>
        </div>
      </div>

      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('pending')}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'pending'
              ? 'border-yellow-500 text-yellow-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Clock className="w-4 h-4" />
          Pending Review
          {pendingPledges.length > 0 && (
            <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {pendingPledges.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('approved')}
          className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'approved'
              ? 'border-green-500 text-green-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          Approved Donations
          {approvedDonations.length > 0 && (
            <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {approvedDonations.length}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'pending' && (
        <>
          {loadingPending ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500" />
            </div>
          ) : pendingPledges.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
              <Heart className="w-16 h-16 mx-auto text-gray-300" />
              <p className="text-gray-500 mt-4 font-medium">No pending organ pledges</p>
              <p className="text-gray-400 text-sm mt-1">All pledges have been reviewed</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {pendingPledges.map((pledge, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-yellow-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="h-1 bg-gradient-to-r from-yellow-400 to-orange-400" />
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center flex-shrink-0">
                          <User className="w-6 h-6 text-yellow-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h3 className="font-bold text-gray-800">{pledge.respondent?.name}</h3>
                            <span className="bg-yellow-100 text-yellow-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                              Pending Review
                            </span>
                          </div>
                          {pledge.respondent?.phone && (
                            <div className="flex items-center gap-1 text-sm text-gray-500 mb-2">
                              <Phone className="w-3 h-3" />
                              <span>{pledge.respondent.phone}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-sm font-bold">
                              🫀 {ORGAN_NAMES[pledge.organ] || pledge.organ}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                              pledge.organCategory === 'living'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-blue-100 text-blue-700'
                            }`}>
                              {pledge.organCategory === 'living' ? '🟢 Living' : '🔵 After-Death'}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                              pledge.entryType === 'request'
                                ? 'bg-orange-100 text-orange-700'
                                : 'bg-teal-100 text-teal-700'
                            }`}>
                              {pledge.entryType === 'request' ? '🩺 Request' : '🎁 Offer'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Clock className="w-3 h-3" />
                          <span>{formatDate(pledge.pledgedAt)}</span>
                        </div>
                        <button
                          onClick={() => openModal(pledge)}
                          className="flex items-center gap-1 bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          Review
                        </button>
                      </div>
                    </div>

                    {(pledge.patientName || pledge.hospitalName) && (
                      <div className="mt-4 pt-4 border-t border-gray-100 flex gap-4 text-sm text-gray-600 flex-wrap">
                        {pledge.patientName && (
                          <div>
                            <span className="text-gray-400 text-xs">Patient: </span>
                            <span className="font-medium">{pledge.patientName}</span>
                          </div>
                        )}
                        {pledge.hospitalName && (
                          <div>
                            <span className="text-gray-400 text-xs">Hospital: </span>
                            <span className="font-medium">{pledge.hospitalName}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {pledge.proofImages && pledge.proofImages.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <p className="text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          Doctor Report Submitted
                        </p>
                        <div className="flex gap-2 flex-wrap">
                          {pledge.proofImages.map((img, i) => (
                            <img
                              key={i}
                              src={img}
                              alt="Doctor Report"
                              className="w-20 h-20 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-80"
                              onClick={() => openModal(pledge)}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {pledge.message && (
                      <div className="mt-3 bg-gray-50 rounded-lg px-3 py-2">
                        <p className="text-xs text-gray-400">Message from donor:</p>
                        <p className="text-sm text-gray-600 mt-0.5">"{pledge.message}"</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'approved' && (
        <>
          {loadingApproved ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-500" />
            </div>
          ) : approvedDonations.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
              <CheckCircle className="w-16 h-16 mx-auto text-gray-300" />
              <p className="text-gray-500 mt-4 font-medium">No approved donations yet</p>
              <p className="text-gray-400 text-sm mt-1">Approved pledges will appear here</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wide">Donor</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wide">Organ</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wide">Patient</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wide">Hospital</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wide">Status</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wide">Date</th>
                    <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {approvedDonations.map((donation, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <User className="w-4 h-4 text-green-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800 text-sm">
                              {donation.respondent?.name || donation.donorName || '—'}
                            </p>
                            <p className="text-xs text-gray-400">
                              {donation.respondent?.phone || donation.donorPhone || '—'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-sm font-bold">
                          🫀 {ORGAN_NAMES[donation.organ] || donation.organ}
                        </span>
                        <p className="text-xs text-gray-400 mt-1">
                          {donation.organCategory === 'living' ? '🟢 Living' : '🔵 After-Death'}
                        </p>
                      </td>
                      <td className="p-4">
                        <p className="text-sm font-medium text-gray-700">
                          {donation.patientName || '—'}
                        </p>
                      </td>
                      <td className="p-4">
                        <p className="text-sm text-gray-600">
                          {donation.hospitalName || '—'}
                        </p>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                          donation.status === 'verified'
                            ? 'bg-emerald-100 text-emerald-700'
                            : donation.status === 'doctor_approved'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          <Shield className="w-3 h-3" />
                          {donation.status === 'verified'
                            ? 'Verified'
                            : donation.status === 'doctor_approved'
                            ? 'Approved'
                            : 'In Progress'}
                        </span>
                      </td>
                      <td className="p-4">
                        <p className="text-xs text-gray-500">
                          {formatDate(donation.completedAt || donation.pledgedAt || donation.createdAt)}
                        </p>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          {donation.proofImages && donation.proofImages.length > 0 && (
                            <button
                              onClick={() => {
                                setSelectedPledge({
                                  ...donation,
                                  requestId: donation.requestId || donation.entryId,
                                  respondentId: donation.respondentId || donation.respondent?.id,
                                });
                                setShowModal(true);
                              }}
                              className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
                              title="View Report"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(donation.requestId || donation.entryId)}
                            className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                            title="Delete Record"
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
          )}
        </>
      )}

      {showModal && selectedPledge && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
              <h2 className="text-xl font-bold text-gray-800">Review Organ Pledge</h2>
              <button
                onClick={() => { setShowModal(false); setSelectedPledge(null); }}
                className="text-gray-400 hover:text-gray-600 text-2xl font-light w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="bg-purple-50 rounded-xl p-4">
                <h3 className="font-semibold text-purple-800 mb-3 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Donor Information
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-500">Name</p>
                    <p className="font-semibold text-gray-800">{selectedPledge.respondent?.name || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <p className="font-semibold text-gray-800">{selectedPledge.respondent?.phone || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Blood Group</p>
                    <p className="font-semibold text-gray-800">{selectedPledge.respondent?.bloodGroup || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Pledged At</p>
                    <p className="font-semibold text-gray-800 text-xs">{formatDate(selectedPledge.pledgedAt)}</p>
                  </div>
                </div>
              </div>

              <div className="bg-red-50 rounded-xl p-4">
                <h3 className="font-semibold text-red-800 mb-3">Donation Details</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-500">Organ</p>
                    <p className="font-bold text-red-700 text-lg">
                      🫀 {ORGAN_NAMES[selectedPledge.organ] || selectedPledge.organ}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Category</p>
                    <p className="font-semibold text-gray-800">
                      {selectedPledge.organCategory === 'living' ? '🟢 Living' : '🔵 After-Death'}
                    </p>
                  </div>
                  {selectedPledge.patientName && (
                    <div>
                      <p className="text-xs text-gray-500">Patient</p>
                      <p className="font-semibold text-gray-800">{selectedPledge.patientName}</p>
                    </div>
                  )}
                  {selectedPledge.hospitalName && (
                    <div>
                      <p className="text-xs text-gray-500">Hospital</p>
                      <p className="font-semibold text-gray-800">{selectedPledge.hospitalName}</p>
                    </div>
                  )}
                </div>
              </div>

              {selectedPledge.proofImages && selectedPledge.proofImages.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gray-600" />
                    Doctor Report ({selectedPledge.proofImages.length} image{selectedPledge.proofImages.length > 1 ? 's' : ''})
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedPledge.proofImages.map((img, i) => (
                      <a key={i} href={img} target="_blank" rel="noopener noreferrer">
                        <img
                          src={img}
                          alt={`Report ${i + 1}`}
                          className="w-full h-48 object-cover rounded-xl border border-gray-200 hover:opacity-90 transition-opacity"
                        />
                      </a>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">Click image to view full size</p>
                </div>
              )}

              {selectedPledge.message && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-700 mb-2">Message from Donor</h3>
                  <p className="text-gray-600 italic">"{selectedPledge.message}"</p>
                </div>
              )}

              {activeTab === 'pending' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Admin Notes{' '}
                    <span className="text-red-500 font-normal">*required for rejection</span>
                  </label>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Add notes (required if rejecting, optional if approving)..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                    rows={3}
                  />
                </div>
              )}

              {activeTab === 'pending' ? (
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleReject}
                    disabled={actionLoading}
                    className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white py-3 rounded-xl font-semibold transition-colors"
                  >
                    {actionLoading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    ) : (
                      <>
                        <X className="w-5 h-5" />
                        Reject Pledge
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleApprove}
                    disabled={actionLoading}
                    className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white py-3 rounded-xl font-semibold transition-colors"
                  >
                    {actionLoading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    ) : (
                      <>
                        <Check className="w-5 h-5" />
                        Approve Pledge
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => { setShowModal(false); setSelectedPledge(null); }}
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