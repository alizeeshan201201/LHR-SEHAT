import { useEffect, useState } from "react";
import {
  Plus, Edit2, Trash2, X, User,
  Phone, Mail, Stethoscope, BadgeCheck,
  MapPin, ShieldCheck, Clock,
} from "lucide-react";
import api from "../api/axios";
import toast from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const SPECIALTIES = [
  "Cardiology", "Neurology", "Orthopedics", "Pediatrics",
  "Gynecology & Obstetrics", "Oncology", "Dermatology",
  "Psychiatry & Mental Health", "Radiology", "Anesthesiology",
  "General Surgery", "Internal Medicine", "Emergency Medicine",
  "Ophthalmology", "ENT (Ear, Nose, Throat)", "Urology",
  "Nephrology", "Gastroenterology", "Pulmonology",
  "Endocrinology", "Rheumatology", "Hematology",
  "Infectious Disease", "Geriatrics", "Dentistry",
  "Physiotherapy", "Nutrition & Dietetics", "Other",
];

const QUALIFICATIONS = [
  "MBBS", "MD", "MS", "FCPS", "MRCP", "FRCS",
  "PhD", "BDS", "MDS", "DNP", "DMRD", "Other",
];

const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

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

const SPEC_COLORS = {
  Cardiology: "bg-red-50 text-red-700 border-red-200",
  Neurology: "bg-purple-50 text-purple-700 border-purple-200",
  Orthopedics: "bg-orange-50 text-orange-700 border-orange-200",
  Pediatrics: "bg-yellow-50 text-yellow-700 border-yellow-200",
  Oncology: "bg-rose-50 text-rose-700 border-rose-200",
  Dermatology: "bg-amber-50 text-amber-700 border-amber-200",
  Psychiatry: "bg-indigo-50 text-indigo-700 border-indigo-200",
  default: "bg-emerald-50 text-emerald-700 border-emerald-200",
};
const specColor = (s) => SPEC_COLORS[s] || SPEC_COLORS.default;

const INITIAL = {
  name: "",
  email: "",
  password: "",
  phone: "",
  gender: "male",
  area: "Gulberg",
  streetAddress: "",
  specialty: "Cardiology",
  pmcLicenseNumber: "",
  cnicNumber: "",
  hospitalAffiliation: "",
  experienceYears: "",
  qualifications: "MBBS",
  profileImage: null,
};

export default function Doctors() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL);
  const [submitting, setSubmitting] = useState(false);

  const set = (field, val) => setForm((p) => ({ ...p, [field]: val }));

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/admin/doctors");
      setList(data.doctors || []);
    } catch {
      toast.error("Failed to load doctors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(INITIAL);
    setModal(true);
  };

  const openEdit = (doc) => {
    setEditing(doc);
    setForm({
      name: doc.name || "",
      email: doc.email || "",
      password: "",
      phone: doc.phone || "",
      gender: doc.gender || "male",
      area: doc.area || "Gulberg",
      streetAddress: doc.streetAddress || "",
      specialty: doc.doctorInfo?.specialty || "Cardiology",
      pmcLicenseNumber: doc.doctorInfo?.pmcLicenseNumber || "",
      cnicNumber: doc.doctorInfo?.cnicNumber || "",
      hospitalAffiliation: doc.doctorInfo?.hospitalAffiliation || "",
      experienceYears: doc.doctorInfo?.experienceYears ?? "",
      qualifications: doc.doctorInfo?.qualifications || "MBBS",
      profileImage: null,
    });
    setModal(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === "profileImage") return;
        if (editing && k === "password" && !v) return;
        if (v === null || v === undefined || v === "") return;
        fd.append(k, v);
      });
      if (form.profileImage) fd.append("profileImage", form.profileImage);
      const cfg = { headers: { "Content-Type": "multipart/form-data" } };
      if (editing) {
        await api.put(`/admin/doctors/${editing._id}/update`, fd, cfg);
        toast.success("Doctor updated ✅");
      } else {
        await api.post("/admin/doctors/create", fd, cfg);
        toast.success("Doctor added ✅");
      }
      setModal(false);
      load();
    } catch (err) {
      console.error("DOCTOR SAVE ERROR:", err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSubmitting(false);
    }
  };

  const del = async (id) => {
    if (!confirm("Permanently delete this doctor?")) return;
    try {
      await api.delete(`/admin/doctors/${id}/reject`);
      toast.success("Doctor deleted");
      load();
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Doctors</h1>
          <p className="text-gray-500 mt-1">{list.length} approved doctor(s)</p>
        </div>
        <button
          onClick={openAdd}
          className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white
                     px-5 py-2.5 rounded-xl font-medium flex items-center gap-2
                     shadow-md hover:opacity-90 transition"
        >
          <Plus className="w-5 h-5" /> Add Doctor
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {list.map((doc) => (
            <div
              key={doc._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100
                         overflow-hidden hover:shadow-md transition flex flex-col"
            >

              <div className="flex flex-1 p-5 gap-4">

                <div className="flex-1 min-w-0 flex flex-col">

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-gray-800 leading-tight truncate">
                      Dr. {doc.name}
                    </h3>
                    {doc.doctorInfo?.isApproved && (
                      <span className="shrink-0 flex items-center gap-1 text-xs
                                       bg-green-50 text-green-700 border border-green-200
                                       px-2 py-0.5 rounded-full font-medium">
                        <ShieldCheck className="w-3 h-3" /> Approved
                      </span>
                    )}
                  </div>

                  <span
                    className={`inline-block self-start text-xs px-2 py-0.5
                                rounded-full border font-medium mt-1
                                ${specColor(doc.doctorInfo?.specialty)}`}
                  >
                    {doc.doctorInfo?.specialty || "—"}
                  </span>

                  <div className="mt-3 space-y-1.5 text-sm text-gray-600 flex-1">
                    <p className="flex items-center gap-1.5 truncate">
                      <Mail className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                      <span className="truncate">{doc.email}</span>
                    </p>

                    {doc.phone && (
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                        {doc.phone}
                      </p>
                    )}

                    <p className="flex items-center gap-1.5">
                      <Stethoscope className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                      {doc.doctorInfo?.qualifications || "—"} ·{" "}
                      {doc.doctorInfo?.experienceYears ?? 0} yr
                      {doc.doctorInfo?.experienceYears !== 1 ? "s" : ""} exp
                    </p>

                    <p className="flex items-center gap-1.5">
                      <BadgeCheck className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                      PMC: {doc.doctorInfo?.pmcLicenseNumber || "—"}
                    </p>

                    {doc.doctorInfo?.hospitalAffiliation && (
                      <p className="flex items-center gap-1.5 truncate">
                        <Clock className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                        <span className="truncate">
                          {doc.doctorInfo.hospitalAffiliation}
                        </span>
                      </p>
                    )}

                    {doc.area && (
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                        {doc.area}
                      </p>
                    )}
                  </div>
                </div>

                <div className="shrink-0">
                  {doc.profileImage ? (
                    <img
                      src={`${API_URL}${doc.profileImage}`}
                      alt={doc.name}
                      className="w-24 h-24 rounded-xl object-cover object-top
                                 border-2 border-gray-100 shadow-sm"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-xl bg-gradient-to-br
                                    from-emerald-100 to-teal-100
                                    flex items-center justify-center
                                    border-2 border-gray-100 shadow-sm">
                      <User className="w-10 h-10 text-emerald-400" />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 px-5 pb-5">
                <button
                  onClick={() => openEdit(doc)}
                  className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700
                             py-2 rounded-lg text-sm font-medium
                             flex items-center justify-center gap-1 transition"
                >
                  <Edit2 className="w-4 h-4" /> Edit
                </button>
                <button
                  onClick={() => del(doc._id)}
                  className="flex-1 bg-red-50 hover:bg-red-100 text-red-700
                             py-2 rounded-lg text-sm font-medium
                             flex items-center justify-center gap-1 transition"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          ))}

          {list.length === 0 && (
            <div className="col-span-full text-center py-20 text-gray-400">
              No approved doctors yet. Click "Add Doctor" to create one.
            </div>
          )}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center
                        justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full
                          max-h-[90vh] overflow-y-auto shadow-2xl">

            <div className="bg-gradient-to-r from-emerald-500 to-teal-600
                            text-white p-6 flex justify-between items-center
                            sticky top-0 z-10 rounded-t-2xl">
              <div>
                <h2 className="text-xl font-bold">
                  {editing ? "Edit Doctor" : "Add Doctor"}
                </h2>
                <p className="text-emerald-100 text-sm mt-0.5">
                  {editing
                    ? "Update doctor profile information"
                    : "Create a new approved doctor account"}
                </p>
              </div>
              <button
                onClick={() => setModal(false)}
                className="hover:bg-white/20 rounded-lg p-1.5 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submit} className="p-6 space-y-5">

              <SectionTitle icon={<User className="w-4 h-4" />}
                            title="Basic Information" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Full Name" required>
                  <input
                    required
                    placeholder="e.g. Ahmed Khan"
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    className={inputCls}
                  />
                </Field>
                <Field label="Email Address" required>
                  <input
                    required
                    type="email"
                    placeholder="doctor@example.com"
                    value={form.email}
                    onChange={(e) => set("email", e.target.value)}
                    disabled={!!editing}
                    className={`${inputCls} ${editing ? "bg-gray-50 cursor-not-allowed" : ""}`}
                  />
                </Field>
              </div>

              <Field
                label={editing ? "New Password (leave blank to keep current)" : "Password"}
                required={!editing}
              >
                <input
                  type="password"
                  required={!editing}
                  placeholder={editing ? "Leave blank to keep current" : "Min 6 characters"}
                  minLength={6}
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                  className={inputCls}
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Phone Number">
                  <input
                    placeholder="03XX-XXXXXXX"
                    value={form.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    className={inputCls}
                  />
                </Field>
                <Field label="Gender" required>
                  <select
                    required
                    value={form.gender}
                    onChange={(e) => set("gender", e.target.value)}
                    className={inputCls}
                  >
                    {GENDERS.map((g) => (
                      <option key={g.value} value={g.value}>{g.label}</option>
                    ))}
                  </select>
                </Field>
              </div>

              <SectionTitle icon={<Stethoscope className="w-4 h-4" />}
                            title="Professional Information" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Specialty" required>
                  <select
                    required
                    value={form.specialty}
                    onChange={(e) => set("specialty", e.target.value)}
                    className={inputCls}
                  >
                    {SPECIALTIES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Qualification" required>
                  <select
                    required
                    value={form.qualifications}
                    onChange={(e) => set("qualifications", e.target.value)}
                    className={inputCls}
                  >
                    {QUALIFICATIONS.map((q) => (
                      <option key={q} value={q}>{q}</option>
                    ))}
                  </select>
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="PMC License Number" required>
                  <input
                    required
                    placeholder="e.g. PMC-12345"
                    value={form.pmcLicenseNumber}
                    onChange={(e) => set("pmcLicenseNumber", e.target.value)}
                    className={inputCls}
                  />
                </Field>
                <Field label="CNIC Number">
                  <input
                    placeholder="XXXXX-XXXXXXX-X"
                    value={form.cnicNumber}
                    onChange={(e) => set("cnicNumber", e.target.value)}
                    className={inputCls}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Experience (years)">
                  <input
                    type="number"
                    min="0"
                    max="60"
                    placeholder="e.g. 5"
                    value={form.experienceYears}
                    onChange={(e) => set("experienceYears", e.target.value)}
                    className={inputCls}
                  />
                </Field>
                <Field label="Hospital Affiliation">
                  <input
                    placeholder="e.g. Shaukat Khanum Hospital"
                    value={form.hospitalAffiliation}
                    onChange={(e) => set("hospitalAffiliation", e.target.value)}
                    className={inputCls}
                  />
                </Field>
              </div>

              <SectionTitle icon={<MapPin className="w-4 h-4" />}
                            title="Location" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Area">
                  <select
                    value={form.area}
                    onChange={(e) => set("area", e.target.value)}
                    className={inputCls}
                  >
                    {LAHORE_AREAS.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Street / Chamber Address">
                  <input
                    placeholder="Room 5, Ground Floor, City Hospital"
                    value={form.streetAddress}
                    onChange={(e) => set("streetAddress", e.target.value)}
                    className={inputCls}
                  />
                </Field>
              </div>

              <SectionTitle icon={<User className="w-4 h-4" />}
                            title="Profile Photo" />

              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => set("profileImage", e.target.files[0])}
                  className="w-full text-sm text-gray-600
                             file:mr-4 file:py-2 file:px-4 file:rounded-lg
                             file:border-0 file:text-sm file:font-medium
                             file:bg-emerald-50 file:text-emerald-700
                             hover:file:bg-emerald-100 cursor-pointer"
                />
                {editing?.profileImage && !form.profileImage && (
                  <div className="mt-2 flex items-center gap-3">
                    <img
                      src={`${API_URL}${editing.profileImage}`}
                      alt="current"
                      className="w-12 h-12 rounded-full object-cover border-2 border-emerald-200"
                    />
                    <span className="text-xs text-gray-500">Current photo</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600
                           text-white py-3 rounded-xl font-medium
                           hover:opacity-90 transition disabled:opacity-60
                           flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4
                                    border-b-2 border-white" />
                    {editing ? "Updating…" : "Adding…"}
                  </>
                ) : (
                  editing ? "Update Doctor" : "Add Doctor"
                )}
              </button>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const inputCls =
  "w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm " +
  "focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none " +
  "transition placeholder:text-gray-400";

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

function SectionTitle({ icon, title }) {
  return (
    <div className="flex items-center gap-2 pt-2">
      <div className="flex items-center justify-center w-6 h-6 bg-emerald-100 text-emerald-600 rounded-md">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
        {title}
      </h3>
      <div className="flex-1 h-px bg-gray-100" />
    </div>
  );
}