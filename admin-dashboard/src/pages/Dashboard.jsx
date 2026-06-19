import { useEffect, useState } from "react";
import {
  Users, UserCheck, Heart, DollarSign, TrendingUp, Clock
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import api from "../api/axios";
import toast from "react-hot-toast";

const StatCard = ({ icon: Icon, label, value, gradient, sub }) => (
  <div className={`relative overflow-hidden rounded-2xl p-6 text-white shadow-lg ${gradient}`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-white/80 text-sm font-medium">{label}</p>
        <h3 className="text-3xl font-bold mt-2">{value}</h3>
        {sub && <p className="text-white/70 text-xs mt-1">{sub}</p>}
      </div>
      <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
        <Icon className="w-6 h-6" />
      </div>
    </div>
    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
  </div>
);

const COLORS = ["#10b981", "#ef4444", "#3b82f6", "#f59e0b"];

const MONTHS = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/admin/stats");
        setStats(data.stats || {});

        const mapped = (data.monthlyTrend || []).map((m) => ({
          month: MONTHS[m._id?.month] || "",
          donations: m.amount || 0,
          count: m.count || 0,
        }));
        setTrends(mapped);
      } catch (err) {
        toast.error("Failed to load dashboard stats");
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
      </div>
    );
  }

  const requestTypes = [
    { name: "Money", value: stats?.activeMoneyRequests || 0 },
    { name: "Blood", value: stats?.activeBloodRequests || 0 },
    { name: "Organ", value: stats?.activeOrganRequests || 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, Admin 👋</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Users}
          label="Total Users"
          value={stats?.totalUsers || 0}
          gradient="bg-gradient-to-br from-emerald-500 to-teal-600"
          sub={`${stats?.bannedUsers || 0} banned`}
        />
        <StatCard
          icon={UserCheck}
          label="Approved Doctors"
          value={stats?.totalDoctors || 0}
          gradient="bg-gradient-to-br from-blue-500 to-indigo-600"
          sub={`${stats?.pendingDoctors || 0} pending`}
        />
        <StatCard
          icon={Heart}
          label="Active Blood Requests"
          value={stats?.activeBloodRequests || 0}
          gradient="bg-gradient-to-br from-rose-500 to-pink-600"
          sub={`${stats?.activeOrganRequests || 0} organ requests`}
        />
        <StatCard
          icon={DollarSign}
          label="Funds Raised"
          value={`Rs ${(stats?.totalDonationsAmount || 0).toLocaleString()}`}
          gradient="bg-gradient-to-br from-amber-500 to-orange-600"
          sub={`${stats?.pendingMoneyDonations || 0} pending`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-800">Money Donation Trends</h3>
              <p className="text-xs text-gray-500">Last 6 months</p>
            </div>
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trends}>
              <defs>
                <linearGradient id="colorDon" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip />
              <Area type="monotone" dataKey="donations" stroke="#10b981" fill="url(#colorDon)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4">Active Requests</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={requestTypes} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                {requestTypes.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}