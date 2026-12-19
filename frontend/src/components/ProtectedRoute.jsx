
import { Navigate, Outlet } from "react-router-dom";
import storage from "../utils/storage.js";

function ProtectedRoute() {
    const session = storage.get("creatorAuthSession", null);

    const isAuthenticated =
        session?.authenticated === true &&
        Boolean(session?.email);

    if (!isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
