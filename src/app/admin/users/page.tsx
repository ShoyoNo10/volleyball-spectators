"use client";

import { useCallback, useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import {
  Search,
  ShieldCheck,
  ShieldOff,
  KeyRound,
  RefreshCw,
  UserRound,
  Mail,
  CalendarDays,
  Smartphone,
  X,
} from "lucide-react";

type UserItem = {
  _id: string;

  username: string | null;

  email: string | null;

  emailVerified: boolean;

  proExpires: string | null;

  isPro: boolean;

  createdAt: string | null;

  hasActiveDevice: boolean;
};

export default function AdminUsersPage() {
  const router = useRouter();

  const [users, setUsers] = useState<UserItem[]>([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [passwordUser, setPasswordUser] = useState<UserItem | null>(null);

  const [newPassword, setNewPassword] = useState("");

  const [message, setMessage] = useState("");

  const [totalUsers, setTotalUsers] = useState(0);
const [totalPro, setTotalPro] = useState(0);

  // =========================
  // ADMIN TOKEN
  // =========================

  function getAdminToken() {
    return localStorage.getItem("adminAuth") || "";
  }

  // =========================
  // LOAD USERS
  // =========================

  const loadUsers = useCallback(
    async (searchValue = "") => {
      try {
        setLoading(true);

        const adminToken = getAdminToken();

        if (!adminToken) {
          router.push("/admin/login");

          return;
        }

        const query = searchValue
          ? `?search=${encodeURIComponent(searchValue)}`
          : "";

        const res = await fetch(`/api/admin/users${query}`, {
          cache: "no-store",

          headers: {
            "x-admin-auth": adminToken,
          },
        });

        if (res.status === 401) {
          localStorage.removeItem("adminAuth");

          router.push("/admin/login");

          return;
        }

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Users авахад алдаа гарлаа");
        }

      setUsers(data.users || []);
setTotalUsers(data.totalUsers || 0);
setTotalPro(data.totalPro || 0);
      } catch (error) {
        console.error(error);

        alert(error instanceof Error ? error.message : "Алдаа гарлаа");
      } finally {
        setLoading(false);
      }
    },
    [router],
  );

  // =========================
  // INITIAL
  // =========================

  useEffect(() => {
    const adminAuth = localStorage.getItem("adminAuth");

    if (!adminAuth) {
      router.push("/admin/login");

      return;
    }

    loadUsers();
  }, [loadUsers, router]);

  // =========================
  // SEARCH
  // =========================

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();

    loadUsers(search);
  }

  // =========================
  // PRO
  // =========================

  async function updatePro(
    userId: string,
    action: "grant" | "remove",
    months?: number,
  ) {
    try {
      setActionLoading(userId);

      const adminToken = getAdminToken();

      const res = await fetch(`/api/admin/users/${userId}/pro`, {
        method: "PATCH",

        headers: {
          "Content-Type": "application/json",

          "x-admin-auth": adminToken,
        },

        body: JSON.stringify({
          action,
          months,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Алдаа гарлаа");
      }

      setMessage(data.message);

      setTimeout(() => {
        setMessage("");
      }, 3000);

      await loadUsers(search);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Алдаа гарлаа");
    } finally {
      setActionLoading(null);
    }
  }

  // =========================
  // PASSWORD
  // =========================

  async function changePassword() {
    if (!passwordUser) {
      return;
    }

    if (!newPassword.trim()) {
      alert("Шинэ password оруул");

      return;
    }

    try {
      setActionLoading(passwordUser._id);

      const adminToken = getAdminToken();

      const res = await fetch(`/api/admin/users/${passwordUser._id}/password`, {
        method: "PATCH",

        headers: {
          "Content-Type": "application/json",

          "x-admin-auth": adminToken,
        },

        body: JSON.stringify({
          password: newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Password солиход алдаа гарлаа");
      }

      setPasswordUser(null);

      setNewPassword("");

      setMessage("Password амжилттай солигдлоо");

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Алдаа гарлаа");
    } finally {
      setActionLoading(null);
    }
  }

  // =========================
  // DATE
  // =========================

  function formatDate(date?: string | null) {
    if (!date) {
      return "-";
    }

    return new Intl.DateTimeFormat("mn-MN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  }

  return (
    <div className="min-h-screen bg-gray-100 text-black">
      <div className="mx-auto max-w-7xl p-4 md:p-8">
        {/* HEADER */}

        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold md:text-3xl">User Management</h1>

            <p className="mt-1 text-sm text-gray-500">
              Хэрэглэгчийн Pro эрх, password удирдах
            </p>
          </div>

          <button
            onClick={() => loadUsers(search)}
            className="flex items-center justify-center gap-2 rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* MESSAGE */}

        {message && (
          <div className="mb-5 rounded-xl border border-green-300 bg-green-100 px-4 py-3 text-sm font-semibold text-green-800">
            {message}
          </div>
        )}

        {/* SEARCH */}

        <form onSubmit={handleSearch} className="mb-6 flex gap-2">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Username эсвэл email хайх..."
              className="w-full rounded-xl border bg-white py-3 pl-11 pr-4 outline-none focus:border-black"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-black px-5 font-semibold text-white"
          >
            Хайх
          </button>
        </form>

        {/* COUNT */}

     {/* COUNT */}

{/* COUNT */}

<div className="mb-6 flex flex-wrap gap-3">
  <div className="rounded-xl border bg-white px-4 py-3 shadow-sm">
    <div className="text-xs text-gray-500">Нийт хэрэглэгч</div>
    <div className="text-xl font-bold text-black">
      {totalUsers}
    </div>
  </div>

  <div className="rounded-xl border bg-white px-4 py-3 shadow-sm">
    <div className="text-xs text-gray-500">Pro эрхтэй</div>
    <div className="text-xl font-bold text-green-600">
      {totalPro}
    </div>
  </div>
</div>

        {/* USERS */}

        {loading ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            Уншиж байна...
          </div>
        ) : users.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            User олдсонгүй
          </div>
        ) : (
          <div className="space-y-4">
            {users.map((user) => (
              <div
                key={user._id}
                className="rounded-2xl bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                  {/* INFO */}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-2 text-lg font-bold">
                        <UserRound size={20} />

                        {user.username || "No username"}
                      </div>

                      {user.isPro ? (
                        <span className="flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                          <ShieldCheck size={14} />
                          PRO
                        </span>
                      ) : (
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-500">
                          FREE
                        </span>
                      )}
                    </div>

                    <div className="mt-3 grid gap-2 text-sm text-gray-600 md:grid-cols-2">
                      <div className="flex items-center gap-2">
                        <Mail size={15} />

                        <span className="truncate">
                          {user.email || "Email байхгүй"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} />
                        Pro expires:
                        <span className="font-medium text-black">
                          {formatDate(user.proExpires)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} />
                        Created:
                        <span>{formatDate(user.createdAt)}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Smartphone size={15} />
                        Device:
                        <span
                          className={
                            user.hasActiveDevice
                              ? "font-semibold text-green-600"
                              : "text-gray-400"
                          }
                        >
                          {user.hasActiveDevice ? "Active" : "None"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ACTIONS */}

                  <div className="flex flex-wrap gap-2">
                    <button
                      disabled={actionLoading === user._id}
                      onClick={() => updatePro(user._id, "grant", 1)}
                      className="rounded-lg bg-green-100 px-3 py-2 text-sm font-bold text-green-700 hover:bg-green-200 disabled:opacity-50"
                    >
                      +1 сар
                    </button>

                    <button
                      disabled={actionLoading === user._id}
                      onClick={() => updatePro(user._id, "grant", 3)}
                      className="rounded-lg bg-green-100 px-3 py-2 text-sm font-bold text-green-700 hover:bg-green-200 disabled:opacity-50"
                    >
                      +3 сар
                    </button>

                    <button
                      disabled={actionLoading === user._id}
                      onClick={() => updatePro(user._id, "grant", 6)}
                      className="rounded-lg bg-green-100 px-3 py-2 text-sm font-bold text-green-700 hover:bg-green-200 disabled:opacity-50"
                    >
                      +6 сар
                    </button>

                    <button
                      disabled={actionLoading === user._id}
                      onClick={() => updatePro(user._id, "grant", 12)}
                      className="rounded-lg bg-green-100 px-3 py-2 text-sm font-bold text-green-700 hover:bg-green-200 disabled:opacity-50"
                    >
                      +1 жил
                    </button>

                    {user.isPro && (
                      <button
                        disabled={actionLoading === user._id}
                        onClick={() => {
                          const ok = confirm(
                            `${user.username || user.email} хэрэглэгчийн Pro эрхийг хасах уу?`,
                          );

                          if (ok) {
                            updatePro(user._id, "remove");
                          }
                        }}
                        className="flex items-center gap-1 rounded-lg bg-red-100 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-200 disabled:opacity-50"
                      >
                        <ShieldOff size={15} />
                        Pro хасах
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setPasswordUser(user);

                        setNewPassword("");
                      }}
                      className="flex items-center gap-1 rounded-lg bg-blue-100 px-3 py-2 text-sm font-bold text-blue-700 hover:bg-blue-200"
                    >
                      <KeyRound size={15} />
                      Password
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PASSWORD MODAL */}

      {passwordUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold">Password солих</h2>

                <p className="mt-1 text-sm text-gray-500">
                  {passwordUser.username || passwordUser.email}
                </p>
              </div>

              <button
                onClick={() => setPasswordUser(null)}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <label className="mb-2 block text-sm font-semibold">
              Шинэ password
            </label>

            <input
              type="text"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Жишээ: Volley@123"
              className="w-full rounded-xl border px-4 py-3 outline-none focus:border-black"
            />

         <p className="mt-2 text-xs text-gray-500">
  Password хамгийн багадаа 8 тэмдэгттэй,
  зай агуулаагүй байна.
</p>

            <div className="mt-6 flex gap-2">
              <button
                onClick={() => setPasswordUser(null)}
                className="flex-1 rounded-xl bg-gray-100 py-3 font-semibold"
              >
                Болих
              </button>

              <button
                disabled={actionLoading === passwordUser._id}
                onClick={changePassword}
                className="flex-1 rounded-xl bg-black py-3 font-semibold text-white disabled:opacity-50"
              >
                {actionLoading === passwordUser._id ? "..." : "Солих"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
