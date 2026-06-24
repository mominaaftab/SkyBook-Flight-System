import { useState } from "react";
import { useListFlights, useCreateFlight, useUpdateFlight, useDeleteFlight, getListFlightsQueryKey } from "@/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout";
import { AuthGuard } from "@/components/auth-guard";
import { Plane, Plus, Pencil, Trash2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

type Flight = {
  id: number;
  from: string;
  to: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  airline: string;
  price: number;
  seats: number;
  status: "active" | "cancelled" | "completed";
};

type FlightForm = {
  from: string;
  to: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  airline: string;
  price: string;
  seats: string;
  status: "active" | "cancelled" | "completed";
};

const emptyForm: FlightForm = {
  from: "", to: "", departureDate: "", departureTime: "", arrivalTime: "",
  airline: "", price: "", seats: "", status: "active",
};

function AdminFlightsContent() {
  const queryClient = useQueryClient();
  const { data: flights = [], isLoading } = useListFlights();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editFlight, setEditFlight] = useState<Flight | null>(null);
  const [form, setForm] = useState<FlightForm>(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [error, setError] = useState("");

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListFlightsQueryKey() });

  const createMutation = useCreateFlight({ mutation: { onSuccess: () => { invalidate(); setDialogOpen(false); }, onError: (e: any) => setError(e?.response?.data?.error || "Error") } });
  const updateMutation = useUpdateFlight({ mutation: { onSuccess: () => { invalidate(); setDialogOpen(false); }, onError: (e: any) => setError(e?.response?.data?.error || "Error") } });
  const deleteMutation = useDeleteFlight({ mutation: { onSuccess: () => { invalidate(); setDeleteConfirm(null); } } });

  const openCreate = () => {
    setEditFlight(null);
    setForm(emptyForm);
    setError("");
    setDialogOpen(true);
  };

  const openEdit = (flight: Flight) => {
    setEditFlight(flight);
    setForm({
      from: flight.from, to: flight.to, departureDate: flight.departureDate,
      departureTime: flight.departureTime, arrivalTime: flight.arrivalTime,
      airline: flight.airline, price: String(flight.price), seats: String(flight.seats), status: flight.status,
    });
    setError("");
    setDialogOpen(true);
  };

  const handleSave = () => {
    const payload = {
      ...form,
      price: parseFloat(form.price),
      seats: parseInt(form.seats, 10),
    };
    if (editFlight) {
      updateMutation.mutate({ id: editFlight.id, data: payload });
    } else {
      createMutation.mutate({ data: payload });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Flights</h1>
          <p className="text-gray-500 mt-1">Add, edit, or remove flights from the system.</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={openCreate}>
          <Plus className="h-4 w-4 mr-1.5" /> Add Flight
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-400">Loading flights...</div>
      ) : flights.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <Plane className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <p className="font-medium text-gray-500 mb-4">No flights yet</p>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={openCreate}>
            Add your first flight
          </Button>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Route</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Airline</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Date</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Time</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Price</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Seats</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Status</th>
                  <th className="text-right px-5 py-3 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {flights.map((flight) => (
                  <tr key={flight.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{flight.from}</p>
                      <p className="text-gray-500 text-xs">→ {flight.to}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-700">{flight.airline}</td>
                    <td className="px-5 py-4 text-gray-700">{flight.departureDate}</td>
                    <td className="px-5 py-4 text-gray-700 text-xs">{flight.departureTime} – {flight.arrivalTime}</td>
                    <td className="px-5 py-4 font-medium text-gray-900">${Number(flight.price).toFixed(2)}</td>
                    <td className="px-5 py-4 text-gray-700">{flight.seats}</td>
                    <td className="px-5 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        flight.status === "active" ? "bg-green-100 text-green-700" :
                        flight.status === "cancelled" ? "bg-red-100 text-red-700" :
                        "bg-gray-100 text-gray-600"
                      }`}>{flight.status}</span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(flight as Flight)} className="h-7 px-2">
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setDeleteConfirm(flight.id)} className="h-7 px-2 text-red-600 border-red-200 hover:bg-red-50">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editFlight ? "Edit Flight" : "Add New Flight"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            {[
              { id: "from", label: "From", placeholder: "New York (JFK)" },
              { id: "to", label: "To", placeholder: "London (LHR)" },
              { id: "airline", label: "Airline", placeholder: "SkyAir", span: 2 },
              { id: "departureDate", label: "Departure Date", placeholder: "2025-06-15" },
              { id: "departureTime", label: "Departure Time", placeholder: "08:00" },
              { id: "arrivalTime", label: "Arrival Time", placeholder: "20:30" },
              { id: "price", label: "Price (USD)", placeholder: "499.99" },
              { id: "seats", label: "Seats Available", placeholder: "180" },
            ].map(({ id, label, placeholder, span }) => (
              <div key={id} className={span === 2 ? "col-span-2" : ""}>
                <Label className="text-gray-700 text-sm">{label}</Label>
                <Input
                  value={form[id as keyof FlightForm]}
                  onChange={e => setForm(f => ({ ...f, [id]: e.target.value }))}
                  placeholder={placeholder}
                  className="mt-1 border-gray-200"
                />
              </div>
            ))}
            <div className="col-span-2">
              <Label className="text-gray-700 text-sm">Status</Label>
              <select
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value as FlightForm["status"] }))}
                className="mt-1 w-full h-9 border border-gray-200 rounded-md px-3 text-sm bg-white"
              >
                <option value="active">Active</option>
                <option value="cancelled">Cancelled</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleSave} disabled={isPending}>
              {isPending ? "Saving..." : editFlight ? "Save Changes" : "Add Flight"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={deleteConfirm !== null} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500" /> Delete Flight
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">Are you sure you want to delete this flight? This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => deleteConfirm && deleteMutation.mutate({ id: deleteConfirm })}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminFlights() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AppLayout>
        <AdminFlightsContent />
      </AppLayout>
    </AuthGuard>
  );
}
