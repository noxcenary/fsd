"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, getToken } from "./api";

// Loads the current user from /me.
// require: "none" (just load if logged in), "user" (must be logged in),
//          "approved" (approved NGO), "admin" (admin role)
// Redirects automatically when the requirement is not met.
export function useMe(require = "none") {
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      if (require !== "none") router.replace("/login");
      setLoading(false);
      return;
    }
    api("/me")
      .then((u) => {
        if (require === "admin" && u.role !== "admin") return router.replace("/");
        if (require === "approved" && u.status !== "approved") return router.replace("/verification");
        setMe(u);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        if (require !== "none") router.replace("/login");
      });
  }, [require, router]);

  return { me, loading };
}
