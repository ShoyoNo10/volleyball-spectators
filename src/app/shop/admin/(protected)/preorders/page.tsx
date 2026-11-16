
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  Phone,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { money } from "../../../components/ProductCard";

type Preorder = {
  _id: string;
  items: {
    name: string;
    color?: string;
    size?: string;
    quantity: number;
    price: number;
  }[];
  customer: {
    name: string;
    phone: string;
    address: string;
    note?: string;
  };
  total: number;
  depositAmount: number;
  remainingAmount: number;
  depositStatus: string;
  balanceStatus: string;
  preorderStatus: string;
  paymentStatus: string;
  createdAt: string;
  paymentError?: string;
};

const labels: Record<string, string> = {
  ORDERED: "Захиалсан",
  SOURCING: "Татаж байна",
  ARRIVED: "Бараа ирсэн",
  COMPLETED: "Дууссан",
  CANCELLED: "Цуцлагдсан",
};

export default function PreordersPage() {
  const [orders, setOrders] = useState<Preorder[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);

    try {
      const res = await fetch(
        "/api/shop/admin/preorders",
        { cache: "no-store" }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Захиалга татаж чадсангүй"
        );
      }

      setOrders(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Алдаа"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function updateStatus(
    id: string,
    preorderStatus: "SOURCING" | "ARRIVED"
  ) {
    setSavingId(id);
    setError("");

    try {
      const res = await fetch(
        "/api/shop/admin/preorders",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id,
            preorderStatus,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Төлөв өөрчлөхөд алдаа гарлаа"
        );
      }

      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Алдаа"
      );
    } finally {
      setSavingId("");
    }
  }

  const depositPaid = orders.filter(
    (o) => o.depositStatus === "PAID"
  ).length;

  const arrived = orders.filter(
    (o) => o.preorderStatus === "ARRIVED"
  ).length;

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-7 text-white">
      <Link
        href="/shop/admin"
        className="mb-6 inline-flex items-center gap-2 text-xs text-white/50"
      >
        <ArrowLeft size={17} />
        Admin
      </Link>

      <div className="mb-7 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-black tracking-widest text-violet-400">
            VOLLEYLIVE SHOP
          </p>
          <h1 className="mt-2 text-2xl font-black">
            Preorder захиалгууд
          </h1>
        </div>

        <button
          onClick={() => void load()}
          disabled={loading}
          className="rounded-xl bg-white/10 p-3 disabled:opacity-40"
        >
          <RefreshCw size={19} />
        </button>
      </div>

      <div className="mb-7 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#1c1b29] p-5">
          <Package
            size={23}
            className="mb-3 text-violet-300"
          />
          <p className="text-2xl font-black">
            {depositPaid}
          </p>
          <p className="mt-1 text-xs text-white/40">
            Урьдчилгаа төлсөн
          </p>
        </div>

        <div className="rounded-2xl bg-[#1c1b29] p-5">
          <Package
            size={23}
            className="mb-3 text-emerald-400"
          />
          <p className="text-2xl font-black">
            {arrived}
          </p>
          <p className="mt-1 text-xs text-white/40">
            Бараа ирсэн
          </p>
        </div>
      </div>

      {error && (
        <p className="mb-5 rounded-xl bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-12 text-center text-white/40">
          Уншиж байна...
        </p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl bg-[#1c1b29] p-10 text-center text-white/50">
          Preorder захиалга байхгүй
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="rounded-2xl border border-white/10 bg-[#1c1b29] p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <p className="font-black">
                    #{order._id.slice(-8).toUpperCase()}
                  </p>
                  <p className="mt-1 text-xs text-white/40">
                    {new Date(
                      order.createdAt
                    ).toLocaleString("mn-MN")}
                  </p>
                </div>

                <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-xs font-bold text-violet-200">
                  {labels[order.preorderStatus] ||
                    order.preorderStatus}
                </span>
              </div>

              <p className="mb-2 font-bold">
                {order.customer.name}
              </p>

              <a
                href={`tel:${order.customer.phone}`}
                className="mb-2 flex items-center gap-2 text-sm text-white/70"
              >
                <Phone size={16} />
                {order.customer.phone}
              </a>

              <p className="mb-3 flex items-start gap-2 text-sm text-white/60">
                <MapPin size={16} />
                {order.customer.address}
              </p>

              {order.customer.note && (
                <p className="mb-3 rounded-xl bg-white/5 p-3 text-xs text-white/60">
                  {order.customer.note}
                </p>
              )}

              <div className="my-5 space-y-3 border-y border-white/10 py-4">
                {order.items.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between gap-3 text-xs"
                  >
                    <span className="text-white/70">
                      {item.name}
                      {item.color
                        ? ` · ${item.color}`
                        : ""}
                      {item.size
                        ? ` · ${item.size}`
                        : ""}
                      {" × "}
                      {item.quantity}
                    </span>
                    <span className="font-bold">
                      {money(
                        item.price * item.quantity
                      )}
                    </span>
                  </div>
                ))}

                <div className="flex justify-between text-sm">
                  <span>Нийт үнэ</span>
                  <b>{money(order.total)}</b>
                </div>

                <div className="flex justify-between gap-2 text-sm">
                  <span>Урьдчилгаа 50%</span>
                  <b
                    className={
                      order.depositStatus === "PAID"
                        ? "text-emerald-400"
                        : "text-amber-300"
                    }
                  >
                    {money(order.depositAmount)}
                    {" · "}
                    {order.depositStatus === "PAID"
                      ? "Төлсөн"
                      : "Төлөөгүй"}
                  </b>
                </div>

                <div className="flex justify-between gap-2 text-sm">
                  <span>Үлдэгдэл 50%</span>
                  <b
                    className={
                      order.balanceStatus === "PAID"
                        ? "text-emerald-400"
                        : "text-white"
                    }
                  >
                    {money(order.remainingAmount)}
                    {" · "}
                    {order.balanceStatus === "PAID"
                      ? "Төлсөн"
                      : "Төлөөгүй"}
                  </b>
                </div>
              </div>

              {order.paymentStatus ===
                "REVIEW_REQUIRED" && (
                <p className="mb-3 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-300">
                  Төлбөрийг шалгах шаардлагатай.
                  {" "}
                  {order.paymentError || ""}
                </p>
              )}

              {order.depositStatus === "PAID" &&
                order.preorderStatus ===
                  "ORDERED" && (
                  <button
                    disabled={
                      savingId === order._id
                    }
                    onClick={() =>
                      void updateStatus(
                        order._id,
                        "SOURCING"
                      )
                    }
                    className="mb-2 w-full rounded-xl bg-[#252433] p-3 text-sm font-bold disabled:opacity-50"
                  >
                    Бараа татаж эхэлсэн
                  </button>
                )}

              {order.depositStatus === "PAID" &&
                ["ORDERED", "SOURCING"].includes(
                  order.preorderStatus
                ) && (
                  <button
                    disabled={
                      savingId === order._id
                    }
                    onClick={() =>
                      void updateStatus(
                        order._id,
                        "ARRIVED"
                      )
                    }
                    className="w-full rounded-xl bg-violet-600 p-3 text-sm font-black disabled:opacity-50"
                  >
                    Бараа ирсэн
                  </button>
                )}

              {order.preorderStatus ===
                "ARRIVED" &&
                order.balanceStatus !== "PAID" && (
                  <p className="mt-3 rounded-xl bg-white/5 p-3 text-xs text-white/60">
                    Бараа ирсэн. Үлдэгдэл 50%-ийн
                    QPay төлбөрийг дараагийн
                    алхамд холбоно.
                  </p>
                )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
