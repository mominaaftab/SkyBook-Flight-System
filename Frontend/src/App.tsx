import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { setBaseUrl, setAuthTokenGetter } from "@/api-client";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import UserDashboard from "@/pages/user/dashboard";
import UserFlights from "@/pages/user/flights";
import UserBookings from "@/pages/user/bookings";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminFlights from "@/pages/admin/flights";
import AdminBookings from "@/pages/admin/bookings";
import AdminUsers from "@/pages/admin/users";

// Configure API base URL
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
setBaseUrl(API_BASE_URL);
setAuthTokenGetter(() => localStorage.getItem("skybook_token"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 30_000,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/user/dashboard" component={UserDashboard} />
      <Route path="/user/flights" component={UserFlights} />
      <Route path="/user/bookings" component={UserBookings} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/flights" component={AdminFlights} />
      <Route path="/admin/bookings" component={AdminBookings} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
