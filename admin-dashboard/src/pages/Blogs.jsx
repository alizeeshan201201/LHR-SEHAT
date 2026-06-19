import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, X, FileText, Eye, EyeOff } from "lucide-react";
import api from "../api/axios";
import toast from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const initial = {
  title: "",
  category: "disease_awareness",
  shortDescription: "",
  content: "",
  tags: "",
  isPublished: true,
  coverImage: null,
};

export default function Blogs() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initial);

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/admin/blogs");
      setList(data.blogs || []);
    } catch {
      toast.error("Failed to load blogs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(initial);
    setModal(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    setForm({
      title: b.title || "",
      category: b.category || "disease_awareness",
      shortDescription: b.shortDescription || "",
      content: b.content || "",
      tags: (b.tags || []).join(", "),
      isPublished: b.isPublished !== false,
      coverImage: null,
    });
    setModal(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("category", form.category);
      fd.append("shortDescription", form.shortDescription);
      fd.append("content", form.content);
      fd.append("tags", form.tags);
      fd.append("isPublished", form.isPublished);
      if (form.coverImage) fd.append("coverImage", form.coverImage);

      if (editing) {
        await api.put(`/admin/blogs/${editing._id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Blog updated ✅");
      } else {
        await api.post("/admin/blogs", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Blog created ✅");
      }
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const del = async (id) => {
    if (!confirm("Delete this blog?")) return;
    try {
      await api.delete(`/admin/blogs/${id}`);
      toast.success("Deleted");
      load();
    } catch {
      toast.error("Failed");
    }
  };

  const categoryLabel = (c) =>
    ({
      disease_awareness: "Disease Awareness",
      prevention: "Prevention",
      emergency: "Emergency",
      nutrition: "Nutrition",
      mental_health: "Mental Health",
      donation: "Donation",
      general: "General",
    }[c] || c);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Blogs</h1>
          <p className="text-gray-500 mt-1">{list.length} post(s)</p>
        </div>
        <button
          onClick={openAdd}
          className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 shadow-md"
        >
          <Plus className="w-5 h-5" /> New Blog
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((b) => (
            <div
              key={b._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition"
            >
              {b.coverImage ? (
                <img
                  src={`${API_URL}${b.coverImage}`}
                  alt=""
                  className="w-full h-40 object-cover"
                />
              ) : (
                <div className="w-full h-40 bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center">
                  <FileText className="w-12 h-12 text-emerald-500" />
                </div>
              )}
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full font-medium">
                    {categoryLabel(b.category)}
                  </span>
                  {b.isPublished ? (
                    <span className="text-xs text-emerald-600 flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      Published
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <EyeOff className="w-3 h-3" />
                      Draft
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-gray-800 mt-2 line-clamp-1">
                  {b.title}
                </h3>
                <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                  {b.shortDescription || b.content?.slice(0, 100)}
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  By {b.authorName || "Admin"} ·{" "}
                  {new Date(b.createdAt).toLocaleDateString()}
                </p>
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => openEdit(b)}
                    className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1"
                  >
                    <Edit2 className="w-4 h-4" /> Edit
                  </button>
                  <button
                    onClick={() => del(b._id)}
                    className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {list.length === 0 && (
            <div className="col-span-full text-center py-20 text-gray-400">
              No blogs yet
            </div>
          )}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-6 flex justify-between items-center">
              <h2 className="text-xl font-bold">
                {editing ? "Edit Blog" : "New Blog"}
              </h2>
              <button onClick={() => setModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={submit} className="p-6 space-y-4">
              <input
                required
                placeholder="Blog Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
              <div className="grid grid-cols-2 gap-4">
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="px-4 py-2.5 border rounded-lg outline-none"
                >
                  <option value="disease_awareness">Disease Awareness</option>
                  <option value="prevention">Prevention</option>
                  <option value="emergency">Emergency</option>
                  <option value="nutrition">Nutrition</option>
                  <option value="mental_health">Mental Health</option>
                  <option value="donation">Donation</option>
                  <option value="general">General</option>
                </select>
                <input
                  placeholder="Tags (comma separated)"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  className="px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
              <input
                required
                maxLength={300}
                placeholder="Short description (max 300 chars)"
                value={form.shortDescription}
                onChange={(e) =>
                  setForm({ ...form, shortDescription: e.target.value })
                }
                className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
              <textarea
                required
                rows="8"
                placeholder="Blog content..."
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Cover Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setForm({ ...form, coverImage: e.target.files[0] })
                  }
                  className="w-full mt-1 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) =>
                    setForm({ ...form, isPublished: e.target.checked })
                  }
                  className="w-4 h-4 accent-emerald-600"
                />
                <span className="text-sm font-medium text-gray-700">
                  Publish immediately
                </span>
              </label>
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-3 rounded-xl font-medium"
              >
                {editing ? "Update Blog" : "Create Blog"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}