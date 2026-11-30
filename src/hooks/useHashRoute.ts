import { useEffect, useState } from "react";

function readRoute(): string {
  const value = window.location.hash.replace(/^#\/?/, "");
  return value || "home";
}

export function useHashRoute(): string {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const handleChange = () => setRoute(readRoute());
    window.addEventListener("hashchange", handleChange);
    return () => window.removeEventListener("hashchange", handleChange);
  }, []);

  return route;
}

export function navigate(route: string): void {
  window.location.hash = `/${route.replace(/^\/+/, "")}`;
}
