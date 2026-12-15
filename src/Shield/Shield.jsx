import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../main";
import "./shield.css";

const PUBLIC_PATHS = ["/", "/loginpage"];

export function Shield({ children }) {
  const location = useLocation();
  const { isLogedIn, isLoading } = useAuth();

  const isPublicRoute = PUBLIC_PATHS.includes(location.pathname);

  // 1. Amíg az AuthProvider ellenőrzi a munkamenetet (/auth/refresh), várunk
  if (isLoading) {
    return null; // vagy <LoadingSpinner />
  }

  // 2. Ha nem publikus az oldal és nincs bejelentkezve a felhasználó, átirányítunk
  if (!isLogedIn && !isPublicRoute) {
    return <Navigate to="/loginpage" replace state={{ from: location }} />;
  }

  // 3. Minden más esetben (bejelentkezve, vagy publikus útvonalon) megjelenítjük a tartalmat
  return <div className="Shield">{children}</div>;
}