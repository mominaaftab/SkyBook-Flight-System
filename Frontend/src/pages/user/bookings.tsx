import { useListBookings } from "@/api-client";
import { AppLayout } from "@/components/layout";
import { AuthGuard } from "@/components/auth-guard";
import { Plane, Clock, CheckCircle, XCircle, Ticket } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

function statusBadge(status: string) {
  if (status === "approved") return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
      <CheckCircle className="h-3.5 w-3.5" /> Approved
    </span>
  );
  if (status === "rejected") return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
      <XCircle className="h-3.5 w-3.5" /> Rejected
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
      <Clock className="h-3.5 w-3.5" /> Pending Review
    </span>
  );
}

function BookingsContent() {
  const { data: bookings = [], isLoading } = useListBookings();
  const sorted = [...bookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
        <p className="text-gray-500 mt-1">Track all your flight bookings and their status.</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-400">Loading your bookings...</div>
      ) : sorted.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <Ticket className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-700 mb-2">No bookings yet</h3>
          <p className="text-sm text-gray-400 mb-6">You haven't booked any flights. Start exploring available routes!</p>
          <Link href="/user/flights">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">Browse flights</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {sorted.map((booking) => (
            <div key={booking.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Plane className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-base">
                        {booking.flight?.from} → {booking.flight?.to}
                      </h3>
                      <p className="text-sm text-gray-500 mt-0.5">{booking.flight?.airline}</p>
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {booking.flight?.departureDate}
                        </span>
                        <span>{booking.flight?.departureTime} – {booking.flight?.arrivalTime}</span>
                        <span>{booking.passengers} passenger{booking.passengers > 1 ? "s" : ""}</span>
                      </div>
                    </div>
                  </div>
                  <div className="sm:text-right flex sm:flex-col items-center sm:items-end gap-3">
                    {statusBadge(booking.status)}
                    <p className="font-bold text-gray-900 text-lg">
                      ${booking.flight ? (Number(booking.flight.price) * booking.passengers).toFixed(2) : "—"}
                    </p>
                    <p className="text-xs text-gray-400">
                      Booking #{booking.id} · {new Date(booking.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {booking.adminMessage && (
                  <div className={`mt-4 p-3 rounded-lg text-sm ${
                    booking.status === "approved" 
                      ? "bg-green-50 text-green-800 border border-green-100" 
                      : booking.status === "rejected"
                        ? "bg-red-50 text-red-800 border border-red-100"
                        : "bg-blue-50 text-blue-800 border border-blue-100"
                  }`}>
                    <p className="font-medium text-xs mb-0.5">Message from admin</p>
                    <p>{booking.adminMessage}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function UserBookings() {
  return (
    <AuthGuard allowedRoles={["user"]}>
      <AppLayout>
        <BookingsContent />
      </AppLayout>
    </AuthGuard>
  );
}
