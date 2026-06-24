import { useListBookings } from "@/api-client";
import { AppLayout } from "@/components/layout";
import { AuthGuard } from "@/components/auth-guard";
import { useAuth } from "@/hooks/use-auth";
import { Plane, Clock, CheckCircle, XCircle, Ticket } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

function statusBadge(status: string) {
  if (status === "approved") return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
      <CheckCircle className="h-3 w-3" /> Approved
    </span>
  );
  if (status === "rejected") return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
      <XCircle className="h-3 w-3" /> Rejected
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
      <Clock className="h-3 w-3" /> Pending
    </span>
  );
}

function UserDashboardContent() {
  const { user } = useAuth();
  const { data: bookings = [], isLoading } = useListBookings();

  const pending = bookings.filter(b => b.status === "pending");
  const approved = bookings.filter(b => b.status === "approved");
  const rejected = bookings.filter(b => b.status === "rejected");
  const recent = [...bookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}</h1>
        <p className="text-gray-500 mt-1">Here's an overview of your bookings.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="h-4.5 w-4.5 text-yellow-600" />
            </div>
            <span className="text-sm font-medium text-yellow-700">Pending</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{pending.length}</p>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-4.5 w-4.5 text-green-600" />
            </div>
            <span className="text-sm font-medium text-green-700">Approved</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{approved.length}</p>
        </div>
        <div className="bg-red-50 border border-red-100 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-red-100 rounded-lg flex items-center justify-center">
              <XCircle className="h-4.5 w-4.5 text-red-600" />
            </div>
            <span className="text-sm font-medium text-red-700">Rejected</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{rejected.length}</p>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recent Bookings</h2>
          <Link href="/user/bookings">
            <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">View all</Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-gray-400">Loading bookings...</div>
        ) : recent.length === 0 ? (
          <div className="p-12 text-center">
            <Ticket className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <p className="font-medium text-gray-500 mb-1">No bookings yet</p>
            <p className="text-sm text-gray-400 mb-4">Start by searching for available flights.</p>
            <Link href="/user/flights">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">Browse flights</Button>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {recent.map((booking) => (
              <div key={booking.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Plane className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">
                        {booking.flight?.from} → {booking.flight?.to}
                      </p>
                      <p className="text-xs text-gray-500">{booking.flight?.airline} · {booking.flight?.departureDate} · {booking.passengers} pax</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {statusBadge(booking.status)}
                    <span className="text-sm font-semibold text-gray-900">
                      ${booking.flight ? (Number(booking.flight.price) * booking.passengers).toFixed(2) : "—"}
                    </span>
                  </div>
                </div>
                {booking.adminMessage && (
                  <div className="mt-2 ml-13 pl-13">
                    <p className="text-xs text-gray-500 italic ml-13">{booking.adminMessage}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {bookings.length > 0 && (
        <div className="mt-6">
          <Link href="/user/flights">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plane className="mr-2 h-4 w-4" />
              Book another flight
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

export default function UserDashboard() {
  return (
    <AuthGuard allowedRoles={["user"]}>
      <AppLayout>
        <UserDashboardContent />
      </AppLayout>
    </AuthGuard>
  );
}
