import { useState } from "react";
import { useListBookings, useUpdateBookingStatus, getListBookingsQueryKey, getGetAdminStatsQueryKey } from "@/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout";
import { AuthGuard } from "@/components/auth-guard";
import { Plane, Clock, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

function statusBadge(status: string) {
  if (status === "approved") return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
      <CheckCircle className="h-3 w-3" /> Approved
    </span>
  );
  if (status === "rejected") return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
      <XCircle className="h-3 w-3" /> Rejected
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
      <Clock className="h-3 w-3" /> Pending
    </span>
  );
}

type Booking = {
  id: number;
  status: string;
  passengers: number;
  adminMessage?: string | null;
  createdAt: string;
  user?: { name: string; email: string } | null;
  flight?: { from: string; to: string; airline: string; departureDate: string; price: number } | null;
};

function AdminBookingsContent() {
  const queryClient = useQueryClient();
  const { data: bookings = [], isLoading } = useListBookings();
  const [selected, setSelected] = useState<Booking | null>(null);
  const [action, setAction] = useState<"approved" | "rejected" | null>(null);
  const [message, setMessage] = useState("");

  const updateMutation = useUpdateBookingStatus({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
        setSelected(null);
        setAction(null);
        setMessage("");
      },
    },
  });

  const sorted = [...bookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleAction = () => {
    if (!selected || !action) return;
    updateMutation.mutate({
      id: selected.id,
      data: {
        status: action,
        adminMessage: message || (action === "approved" ? "Your flight has been booked and confirmed!" : "Sorry, your booking could not be approved at this time."),
      },
    });
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">All Bookings</h1>
        <p className="text-gray-500 mt-1">Review and manage flight booking requests from users.</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-400">Loading bookings...</div>
      ) : sorted.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <Plane className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <p className="font-medium text-gray-500">No bookings yet</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Booking</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500">User</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Flight</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Pax</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Total</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Status</th>
                  <th className="text-right px-5 py-3 font-medium text-gray-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {sorted.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">#{booking.id}</p>
                      <p className="text-xs text-gray-400">{new Date(booking.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{booking.user?.name}</p>
                      <p className="text-xs text-gray-500">{booking.user?.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{booking.flight?.from} → {booking.flight?.to}</p>
                      <p className="text-xs text-gray-500">{booking.flight?.airline} · {booking.flight?.departureDate}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-700">{booking.passengers}</td>
                    <td className="px-5 py-4 font-medium text-gray-900">
                      ${booking.flight ? (Number(booking.flight.price) * booking.passengers).toFixed(2) : "—"}
                    </td>
                    <td className="px-5 py-4">{statusBadge(booking.status)}</td>
                    <td className="px-5 py-4 text-right">
                      {booking.status === "pending" ? (
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            className="h-7 bg-green-600 hover:bg-green-700 text-white text-xs px-3"
                            onClick={() => { setSelected(booking as Booking); setAction("approved"); setMessage(""); }}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            className="h-7 bg-red-600 hover:bg-red-700 text-white text-xs px-3"
                            onClick={() => { setSelected(booking as Booking); setAction("rejected"); setMessage(""); }}
                          >
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirm Dialog */}
      <Dialog open={!!selected && !!action} onOpenChange={() => { setSelected(null); setAction(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {action === "approved" ? (
                <><CheckCircle className="h-5 w-5 text-green-500" /> Approve Booking</>
              ) : (
                <><XCircle className="h-5 w-5 text-red-500" /> Reject Booking</>
              )}
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="bg-blue-50 rounded-lg p-4 text-sm">
                <p className="font-medium text-blue-900">{selected.user?.name}</p>
                <p className="text-blue-700 mt-1">{selected.flight?.from} → {selected.flight?.to}</p>
                <p className="text-blue-600 text-xs mt-1">{selected.flight?.departureDate} · {selected.passengers} passenger{selected.passengers > 1 ? "s" : ""}</p>
              </div>
              <div>
                <Label className="text-gray-700 font-medium text-sm">Message to user</Label>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={action === "approved"
                    ? "Your flight has been booked and confirmed!"
                    : "Sorry, your booking could not be approved at this time."
                  }
                  className="mt-1.5 border-gray-200 resize-none"
                  rows={3}
                />
                <p className="text-xs text-gray-400 mt-1">Leave blank to use the default message.</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setSelected(null); setAction(null); }}>Cancel</Button>
            <Button
              className={action === "approved" ? "bg-green-600 hover:bg-green-700 text-white" : "bg-red-600 hover:bg-red-700 text-white"}
              onClick={handleAction}
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? "Processing..." : action === "approved" ? "Confirm Approval" : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminBookings() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AppLayout>
        <AdminBookingsContent />
      </AppLayout>
    </AuthGuard>
  );
}
