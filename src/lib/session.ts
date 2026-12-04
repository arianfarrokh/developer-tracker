export function signOut(loginPath = "/login") {
  localStorage.removeItem("token");
  // A full navigation clears the dashboard's in-memory caches.
  window.location.replace(loginPath);
}
