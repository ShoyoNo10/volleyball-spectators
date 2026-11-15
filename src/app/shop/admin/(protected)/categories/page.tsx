
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";

type Category = {
  _id: string;
  name: string;
  image: string;
  order: number;
  active: boolean;
};

export default function AdminCategories() {
  const [items, setItems] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/shop/admin/categories", {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Ангилал татахад алдаа гарлаа");
    setItems(await res.json());
  }

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/shop/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setName("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Алдаа");
    } finally {
      setLoading(false);
    }
  }

  function updateLocal(id: string, patch: Partial<Category>) {
    setItems((prev) =>
      prev.map((item) =>
        item._id === id ? { ...item, ...patch } : item
      )
    );
  }

  async function save(item: Category) {
    setError("");

    try {
      const res = await fetch("/api/shop/admin/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item._id,
          name: item.name,
          image: item.image,
          order: Number(item.order),
          active: item.active,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Алдаа");
    }
  }

  async function remove(id: string) {
    if (!confirm("Энэ ангиллыг устгах уу?")) return;

    const res = await fetch(
      `/api/shop/admin/categories?id=${id}`,
      { method: "DELETE" }
    );
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Устгаж чадсангүй");
      return;
    }

    await load();
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 pb-36 pt-7">
      <Link
        href="/shop/admin"
        className="mb-6 inline-flex items-center gap-2 text-xs text-white/50"
      >
        <ArrowLeft size={17} /> Admin
      </Link>

      <h1 className="text-2xl font-black">Ангилал удирдах</h1>
      <p className="mt-2 text-xs text-white/40">
        Барааны ангиллуудыг эндээс нэмнэ.
      </p>

      <form
        onSubmit={add}
        className="mt-7 flex gap-2 rounded-2xl border border-white/10 bg-[#1c1b29] p-3"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Шинэ ангиллын нэр"
          className="min-w-0 flex-1 rounded-xl bg-[#252433] px-4 py-3 text-sm outline-none"
          required
          maxLength={100}
        />
        <button
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 text-xs font-black disabled:opacity-50"
        >
          <Plus size={17} /> Нэмэх
        </button>
      </form>

      {error && (
        <p className="mt-4 text-xs text-red-400">{error}</p>
      )}

      <div className="mt-6 space-y-3">
        {items.map((item) => (
          <div
            key={item._id}
            className="rounded-2xl border border-white/10 bg-[#1c1b29] p-4"
          >
            <input
              value={item.name}
              onChange={(e) =>
                updateLocal(item._id, { name: e.target.value })
              }
              className="w-full rounded-lg bg-[#252433] p-3 text-sm font-bold outline-none"
            />

            <div className="mt-3 grid grid-cols-[1fr_80px] gap-2">
              <input
                value={item.image || ""}
                onChange={(e) =>
                  updateLocal(item._id, { image: e.target.value })
                }
                placeholder="Зургийн URL (заавал биш)"
                className="min-w-0 rounded-lg bg-[#252433] p-3 text-xs outline-none"
              />

              <input
                type="number"
                value={item.order}
                onChange={(e) =>
                  updateLocal(item._id, {
                    order: Number(e.target.value),
                  })
                }
                className="rounded-lg bg-[#252433] p-3 text-xs outline-none"
              />
            </div>

            <label className="mt-4 flex items-center gap-2 text-xs text-white/60">
              <input
                type="checkbox"
                checked={item.active}
                onChange={(e) =>
                  updateLocal(item._id, { active: e.target.checked })
                }
              />
              Идэвхтэй
            </label>

            <div className="mt-4 flex gap-2">
              <button
                onClick={() => save(item)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-xs font-bold"
              >
                <Save size={16} /> Хадгалах
              </button>

              <button
                onClick={() => remove(item._id)}
                className="rounded-xl bg-red-500/10 px-4 text-red-400"
                aria-label="Устгах"
              >
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
