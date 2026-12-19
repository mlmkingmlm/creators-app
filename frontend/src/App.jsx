
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Home from "./pages/Home";
import WebsiteSetup from "./pages/WebsiteSetup";
import BookingsDashboard from "./pages/bookings/BookingDashboard";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
    return (
        <BrowserRouter>

            <Routes>

                {/* Public Route */}
                <Route path="/" element={<Home />} />

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>

                    <Route
                        path="/website-setup"
                        element={<WebsiteSetup />}
                    />

                    <Route
                        path="/bookings"
                        element={<BookingsDashboard />}
                    />

                </Route>

                {/* Fallback */}
                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
