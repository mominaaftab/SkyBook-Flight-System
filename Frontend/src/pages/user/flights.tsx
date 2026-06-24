import { useState } from "react";
import { useListFlights, useCreateBooking, getListBookingsQueryKey } from "@/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout";
import { AuthGuard } from "@/components/auth-guard";
import { Plane, Search, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";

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
  status: string;
};

function FlightsContent() {
  const queryClient = useQueryClient();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [passengers, setPassengers] = useState(1);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const { data: flights = [], isLoading } = useListFlights({ from: from || undefined, to: to || undefined });

  const activeFlights = flights.filter(f => f.status === "active");

  const bookingMutation = useCreateBooking({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
        setBookingSuccess(true);
        setBookingError("");
      },
      onError: (err: any) => {
        setBookingError(err?.response?.data?.error || "Failed to book flight.");
      },
    },
  });

  const handleBook = () => {
    if (!selectedFlight) return;
    bookingMutation.mutate({ data: { flightId: selectedFlight.id, passengers } });
  };

  const openBookingDialog = (flight: Flight) => {
    setSelectedFlight(flight);
    setPassengers(1);
    setBookingError("");
    setBookingSuccess(false);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Available Flights</h1>
        <p className="text-gray-500 mt-1">Search and book your next flight.</p>
      </div>

      {/* Search */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Label className="text-xs text-gray-500 mb-1">From</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="Origin city or airport"
              className="pl-9 border-gray-200"
            />
          </div>
        </div>
        <div className="flex-1">
          <Label className="text-xs text-gray-500 mb-1">To</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="Destination city or airport"
              className="pl-9 border-gray-200"
            />
          </div>
        </div>
        <div className="flex items-end">
          <Button
            variant="outline"
            onClick={() => { setFrom(""); setTo(""); }}
            className="border-gray-200 text-gray-600"
          >
            Clear
          </Button>
        </div>
      </div>

      {/* Flights List */}
      {isLoading ? (
        <div className="text-center py-12 text-gray-400">Loading flights...</div>
      ) : activeFlights.length === 0 ? (
        <div className="text-center py-12">
          <Plane className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <p className="font-medium text-gray-500">No flights found</p>
          <p className="text-sm text-gray-400 mt-1">Try adjusting your search filters</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activeFlights.map((flight) => (
            <div key={flight.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{flight.airline}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-center">
                      <p className="text-xl font-bold text-gray-900">{flight.departureTime}</p>
                      <p className="text-xs text-gray-500 mt-0.5 max-w-[120px] truncate">{flight.from}</p>
                    </div>
                    <div className="flex-1 flex items-center gap-2">
                      <div className="flex-1 h-px bg-gray-200" />
                      <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Plane className="h-3.5 w-3.5 text-blue-600" />
                      </div>
                      <div className="flex-1 h-px bg-gray-200" />
                    </div>
                    <div className="text-center">
                      <p className="text-xl font-bold text-gray-900">{flight.arrivalTime}</p>
                      <p className="text-xs text-gray-500 mt-0.5 max-w-[120px] truncate">{flight.to}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {flight.departureDate}
                    </span>
                    <span>{flight.seats} seats left</span>
                  </div>
                </div>
                <div className="sm:text-right flex sm:flex-col items-center sm:items-end gap-4">
                  <div>
                    <p className="text-2xl font-bold text-gray-900">${Number(flight.price).toFixed(2)}</p>
                    <p className="text-xs text-gray-500">per person</p>
                  </div>
                  <Button
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={() => openBookingDialog(flight)}
                  >
                    Book Now
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Dialog */}
      <Dialog open={!!selectedFlight} onOpenChange={(open) => { if (!open) setSelectedFlight(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Booking</DialogTitle>
          </DialogHeader>
          {selectedFlight && !bookingSuccess && (
            <div className="space-y-5">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Plane className="h-4 w-4 text-blue-600" />
                  <span className="font-medium text-blue-900">{selectedFlight.airline}</span>
                </div>
                <p className="text-sm text-blue-800">
                  {selectedFlight.from} → {selectedFlight.to}
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  {selectedFlight.departureDate} · {selectedFlight.departureTime} – {selectedFlight.arrivalTime}
                </p>
              </div>

              <div>
                <Label className="text-gray-700 font-medium">Number of passengers</Label>
                <Input
                  type="number"
                  min={1}
                  max={selectedFlight.seats}
                  value={passengers}
                  onChange={(e) => setPassengers(parseInt(e.target.value, 10) || 1)}
                  className="mt-1.5 border-gray-200"
                />
              </div>

              <div className="bg-gray-50 rounded-lg p-3 flex justify-between items-center">
                <span className="text-sm text-gray-600">Total cost</span>
                <span className="font-bold text-gray-900">
                  ${(Number(selectedFlight.price) * passengers).toFixed(2)}
                </span>
              </div>

              {bookingError && (
                <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{bookingError}</p>
              )}
            </div>
          )}

          {bookingSuccess && (
            <div className="py-4 text-center">
              <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plane className="h-7 w-7 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Booking submitted!</h3>
              <p className="text-sm text-gray-500">
                Your booking is pending admin approval. You'll see the status in your bookings dashboard.
              </p>
            </div>
          )}

          <DialogFooter>
            {!bookingSuccess ? (
              <>
                <Button variant="outline" onClick={() => setSelectedFlight(null)}>Cancel</Button>
                <Button
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={handleBook}
                  disabled={bookingMutation.isPending}
                >
                  {bookingMutation.isPending ? "Booking..." : "Confirm Booking"}
                </Button>
              </>
            ) : (
              <Button className="bg-blue-600 hover:bg-blue-700 text-white w-full" onClick={() => setSelectedFlight(null)}>
                Done
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function UserFlights() {
  return (
    <AuthGuard allowedRoles={["user"]}>
      <AppLayout>
        <FlightsContent />
      </AppLayout>
    </AuthGuard>
  );
}
