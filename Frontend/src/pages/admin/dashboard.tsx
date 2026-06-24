import { useGetAdminStats, useListBookings } from "@/api-client";
import { AppLayout } from "@/components/layout";
import { AuthGuard } from "@/components/auth-guard";
import { Plane, Users, Ticket, Clock, CheckCircle, XCircle } from "lucide-react";

function statusBadge(status: string) {
  if (status === "approved") return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
      <CheckCircle className="h-3 w-3" /> Approved
    </span>
  );
  if (status === "rejected") return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
      <XCircle className="h-3 w-3" /> Rejected
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
      <Clock className="h-3 w-3" /> Pending
    </span>
  );
}

function AdminDashboardContent() {
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: bookings = [], isLoading: bookingsLoading } = useListBookings();

  const recent = [...bookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  const statCards = [
    { label: "Total Flights", value: stats?.totalFlights ?? 0, icon: Plane, color: "blue" },
    { label: "Total Bookings", value: stats?.totalBookings ?? 0, icon: Ticket, color: "indigo" },
    { label: "Pending", value: stats?.pendingBookings ?? 0, icon: Clock, color: "yellow" },
    { label: "Approved", value: stats?.approvedBookings ?? 0, icon: CheckCircle, color: "green" },
    { label: "Rejected", value: stats?.rejectedBookings ?? 0, icon: XCircle, color: "red" },
    { label: "Total Users", value: stats?.totalUsers ?? 0, icon: Users, color: "purple" },
  ];

  const colorMap: Record<string, string> = {
    blue: "bg-blue-50 border-blue-100 text-blue-700 bg-blue-100",
    indigo: "bg-indigo-50 border-indigo-100 text-indigo-700 bg-indigo-100",
    yellow: "bg-yellow-50 border-yellow-100 text-yellow-700 bg-yellow-100",
    green: "bg-green-50 border-green-100 text-green-700 bg-green-100",
    red: "bg-red-50 border-red-100 text-red-700 bg-red-100",
    purple: "bg-purple-50 border-purple-100 text-purple-700 bg-purple-100",
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Overview</h1>
        <p className="text-gray-500 mt-1">Platform at a glance.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color }) => {
          const parts = colorMap[color].split(" ");
          const bg = parts[0];
          const border = parts[1];
          const textColor = parts[2];
          const iconBg = parts[3];
          return (
            <div key={label} className={`${bg} border ${border} rounded-xl p-5`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-9 h-9 ${iconBg} rounded-lg flex items-center justify-center`}>
                  <Icon className={`h-4.5 w-4.5 ${textColor}`} />
                </div>
                <span className={`text-sm font-medium ${textColor}`}>{label}</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {statsLoading ? "—" : value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Recent bookings */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recent Bookings</h2>
        </div>
        {bookingsLoading ? (
          <div className="p-8 text-center text-gray-400">Loading bookings...</div>
        ) : recent.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No bookings yet.</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {recent.map(booking => (
              <div key={booking.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Plane className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">
                      {booking.flight?.from} → {booking.flight?.to}
                    </p>
                    <p className="text-xs text-gray-500">{booking.user?.name} · {booking.passengers} pax</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {statusBadge(booking.status)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AppLayout>
        <AdminDashboardContent />
      </AppLayout>
    </AuthGuard>
  );
}
