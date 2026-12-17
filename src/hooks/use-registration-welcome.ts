import { useState } from "react";
import { useNavigate } from "react-router-dom";

/** Delays the existing access destination only when the service requests a welcome. */
export function useRegistrationWelcome() {
  const navigate = useNavigate();
  const [destination, setDestination] = useState<string | null>(null);
  const complete = (path: string, registrationWelcome = false) => {
    if (registrationWelcome) setDestination(path);
    else navigate(path, { replace: true });
  };
  const continueToDestination = () => {
    if (!destination) return;
    setDestination(null);
    navigate(destination, { replace: true });
  };
  return { open: destination !== null, complete, continueToDestination };
}