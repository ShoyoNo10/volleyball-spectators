
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Save,
  Pencil,
  Trash2,
  Upload,
  X,
  ImageIcon,
} from "lucide-react";

type Brand = {
  _id: string;
  name: string;
  slug: string;
  image: string;
  sortOrder: number;
  active: boolean;
};

type BrandForm = {
  name: string;
  slug: string;
  image: string;
  sortOrder: number;
  active: boolean;
};

const emptyForm: BrandForm = {
  name: "",
  slug: "",
  image: "",
  sortOrder: 0,
  active: true,
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#252433] px-4 py-3 text-sm text-white outline-none focus:border-violet-500";

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [form, setForm] = useState<BrandForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    const res = await fetch("/api/shop/admin/brands", {
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error("Брэндүүдийг татаж чадсангүй");
    }

    setBrands(await res.json());
  }

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, []);

  function update(patch: Partial<BrandForm>) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  function newBrand() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setSuccess("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editBrand(brand: Brand) {
    setEditingId(brand._id);
    setForm({
      name: brand.name,
      slug: brand.slug,
      image: brand.image || "",
      sortOrder: brand.sortOrder || 0,
      active: brand.active,
    });
    setError("");
    setSuccess("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function uploadImage(file: File | undefined) {
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const data = new FormData();
      data.append("file", file);

      const res = await fetch("/api/shop/admin/upload", {
        method: "POST",
        body: data,
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Зураг upload алдаа");
      }

      update({ image: result.url });
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Зураг upload алдаа"
      );
    } finally {
      setUploading(false);
    }
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/shop/admin/brands", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          ...(editingId ? { id: editingId } : {}),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Хадгалж чадсангүй");
      }

      await load();
      setShowForm(false);
      setEditingId(null);
      setSuccess("Брэнд амжилттай хадгалагдлаа");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Алдаа гарлаа"
      );
    } finally {
      setSaving(false);
    }
  }

  async function hideBrand(id: string) {
    if (!confirm("Энэ брэндийг нуух уу?")) return;

    try {
      const res = await fetch(
        `/api/shop/admin/brands?id=${id}`,
        { method: "DELETE" }
      );

      if (!res.ok) {
        throw new Error("Брэнд нууж чадсангүй");
      }

      await load();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Алдаа"
      );
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-7">
      <Link
        href="/shop/admin"
        className="mb-6 inline-flex items-center gap-2 text-xs text-white/50"
      >
        <ArrowLeft size={17} />
        Admin
      </Link>

      <div className="mb-7 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">Брэнд удирдах</h1>
          <p className="mt-2 text-xs text-white/40">
            Нийт {brands.length} брэнд
          </p>
        </div>

        <button
          type="button"
          onClick={newBrand}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-xs font-black"
        >
          <Plus size={17} />
          Брэнд нэмэх
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-xl bg-red-500/10 p-4 text-xs text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-xl bg-emerald-500/10 p-4 text-xs text-emerald-400">
          {success}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={save}
          className="mb-8 space-y-5 rounded-3xl border border-violet-400/20 bg-[#1c1b29] p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black">
              {editingId ? "Брэнд засах" : "Шинэ брэнд"}
            </h2>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg bg-white/10 p-2"
            >
              <X size={18} />
            </button>
          </div>

          <div>
            <label className="mb-2 block text-xs text-white/60">
              Брэндийн нэр
            </label>
            <input
              required
              maxLength={100}
              value={form.name}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="Жишээ: Mizuno"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-white/60">
              Slug (хоосон бол автоматаар)
            </label>
            <input
              value={form.slug}
              onChange={(e) => update({ slug: e.target.value })}
              placeholder="mizuno"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-white/60">
              Дараалал
            </label>
            <input
              type="number"
              min={0}
              step={1}
              value={form.sortOrder}
              onChange={(e) =>
                update({ sortOrder: Number(e.target.value) })
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-3 block text-xs text-white/60">
              Брэндийн лого
            </label>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-[#252433] p-5 text-xs font-bold text-white/60">
              <Upload size={19} />
              {uploading ? "Upload хийж байна..." : "Лого сонгох"}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                disabled={uploading}
                onChange={(e) => {
                  void uploadImage(e.target.files?.[0]);
                  e.target.value = "";
                }}
                className="hidden"
              />
            </label>

            {form.image && (
              <div className="relative mt-3 h-28 w-28 overflow-hidden rounded-xl bg-white p-2">
                <Image
                  src={form.image}
                  alt="Брэндийн лого"
                  fill
                  unoptimized
                  sizes="112px"
                  className="object-contain p-2"
                />

                <button
                  type="button"
                  onClick={() => update({ image: "" })}
                  className="absolute right-1 top-1 rounded-full bg-red-600 p-1 text-white"
                >
                  <X size={13} />
                </button>
              </div>
            )}
          </div>

          <label className="flex items-center gap-3 text-xs font-bold text-white/60">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => update({ active: e.target.checked })}
              className="accent-violet-600"
            />
            Дэлгүүрт харагдах
          </label>

          <button
            type="submit"
            disabled={saving || uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 text-sm font-black disabled:opacity-40"
          >
            <Save size={18} />
            {saving ? "Хадгалж байна..." : "Брэнд хадгалах"}
          </button>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {brands.map((brand) => (
          <div
            key={brand._id}
            className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#1c1b29] p-3"
          >
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
              {brand.image ? (
                <Image
                  src={brand.image}
                  alt={brand.name}
                  fill
                  unoptimized
                  sizes="80px"
                  className="object-contain p-2"
                />
              ) : (
                <ImageIcon size={25} className="text-black/20" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-black">{brand.name}</p>
              <p className="mt-1 text-[11px] text-white/40">
                {brand.slug} · Дараалал: {brand.sortOrder}
              </p>
              <p className="mt-1 text-[11px] text-white/40">
                {brand.active ? "Идэвхтэй" : "Нуусан"}
              </p>

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => editBrand(brand)}
                  className="flex items-center gap-1 rounded-lg bg-white/10 px-3 py-2 text-[11px] font-bold"
                >
                  <Pencil size={13} />
                  Засах
                </button>

                <button
                  type="button"
                  onClick={() => hideBrand(brand._id)}
                  className="flex items-center gap-1 rounded-lg bg-red-500/10 px-3 py-2 text-[11px] font-bold text-red-400"
                >
                  <Trash2 size={13} />
                  Нуух
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
