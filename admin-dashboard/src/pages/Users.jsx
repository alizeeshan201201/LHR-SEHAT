import { useEffect, useState } from "react";
import { Search, Trash2, Shield, UserX } from "lucide-react";
import api from "../api/axios";
import toast from "react-hot-toast";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [banned, setBanned] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (role) params.role = role;
      if (banned) params.banned = banned;

      const { data } = await api.get("/admin/users", { params });

      setUsers(data.users || []);
    } catch {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const t = setTimeout(load, 400);
    return () => clearTimeout(t);
  }, [search, role, banned]);

  const del = async (id, name) => {
    if (!confirm(`Ban & delete ${name}? This is permanent.`)) return;

    try {
      await api.delete(`/admin/users/${id}`);
      toast.success("User banned & deleted");
      load();
    } catch {
      toast.error("Failed");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Users Management
        </h1>
        <p className="text-gray-500 mt-1">
          {users.length} user(s)
        </p>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-gray-100 flex flex-wrap gap-3">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            placeholder="Search name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="px-4 py-2.5 border rounded-lg outline-none"
        >
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="doctor">Doctor</option>
          <option value="admin">Admin</option>
        </select>

        <select
          value={banned}
          onChange={(e) => setBanned(e.target.value)}
          className="px-4 py-2.5 border rounded-lg outline-none"
        >
          <option value="">All Status</option>
          <option value="false">Active</option>
          <option value="true">Banned</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase">
                  User
                </th>
                <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase">
                  Role
                </th>
                <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase">
                  Status
                </th>
                <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase">
                  Joined
                </th>
                <th className="text-left p-4 text-xs font-semibold text-gray-600 uppercase">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {users.map((u) => (
                <tr
                  key={u._id}
                  className="border-t border-gray-100 hover:bg-gray-50"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-semibold text-sm">
                        {(u.name || "U")[0].toUpperCase()}
                      </div>

                      <div>
                        <p className="font-medium text-gray-800">
                          {u.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {u.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="p-4">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        u.role === "admin"
                          ? "bg-purple-50 text-purple-700"
                          : u.role === "doctor"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>

                  <td className="p-4">
                    {u.banned ? (
                      <span className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded-full font-medium flex items-center gap-1 w-fit">
                        <UserX className="w-3 h-3" />
                        Banned
                      </span>
                    ) : (
                      <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full font-medium flex items-center gap-1 w-fit">
                        <Shield className="w-3 h-3" />
                        Active
                      </span>
                    )}
                  </td>

                  <td className="p-4 text-sm text-gray-500">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>

                  <td className="p-4">
                    {u.role !== "admin" && (
                      <button
                        onClick={() => del(u._id, u.name)}
                        className="bg-red-50 hover:bg-red-100 text-red-700 p-2 rounded-lg"
                        title="Ban & Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="p-8 text-center text-gray-400"
                  >
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}