
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
  Pencil,
  Package,
} from "lucide-react";
import { money } from "../../../components/ProductCard";

type Category = {
  _id: string;
  name: string;
  active: boolean;
};

type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  quality: string;
  categoryId: Category | string;
  images: string[];
  realImages: string[];
  active: boolean;
};

type FormData = {
  name: string;
  description: string;
  price: number;
  stock: number;
  quality: string;
  categoryId: string;
  images: string[];
  realImages: string[];
  active: boolean;
};

const emptyForm: FormData = {
  name: "",
  description: "",
  price: 0,
  stock: 0,
  quality: "original",
  categoryId: "",
  images: [],
  realImages: [],
  active: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<FormData>({ ...emptyForm });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    const [productRes, categoryRes] = await Promise.all([
      fetch("/api/shop/admin/products", { cache: "no-store" }),
      fetch("/api/shop/admin/categories", { cache: "no-store" }),
    ]);

    if (!productRes.ok || !categoryRes.ok) {
      throw new Error("Мэдээлэл татахад алдаа гарлаа");
    }

    setProducts(await productRes.json());
    setCategories(await categoryRes.json());
  }

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, []);

  function update(patch: Partial<FormData>) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  function newProduct() {
    setEditingId(null);
    setForm({ ...emptyForm, images: [], realImages: [] });
    setError("");
    setSuccess("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editProduct(product: Product) {
    const categoryId =
      typeof product.categoryId === "string"
        ? product.categoryId
        : product.categoryId?._id || "";

    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      quality: product.quality,
      categoryId,
      images: [...(product.images || [])],
      realImages: [...(product.realImages || [])],
      active: product.active,
    });
    setShowForm(true);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function uploadImages(
    files: FileList | null,
    field: "images" | "realImages"
  ) {
    if (!files?.length) return;

    setUploading(true);
    setError("");

    try {
      const uploaded: string[] = [];

      for (const file of Array.from(files)) {
        const data = new FormData();
        data.append("file", file);

        const res = await fetch("/api/shop/admin/upload", {
          method: "POST",
          body: data,
        });

        const result = await res.json();

        if (!res.ok) {
          throw new Error(result.error || "Upload failed");
        }

        uploaded.push(result.url);
      }

      setForm((prev) => ({
        ...prev,
        [field]: [...prev[field], ...uploaded],
      }));
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Зураг upload алдаа"
      );
    } finally {
      setUploading(false);
    }
  }

  function removeImage(
    field: "images" | "realImages",
    index: number
  ) {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();

    if (!form.categoryId) {
      setError("Ангилал сонгоно уу");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/shop/admin/products", {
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
      setSuccess("Бараа амжилттай хадгалагдлаа");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Алдаа гарлаа");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Энэ барааг дэлгүүрээс нуух уу?")) return;

    try {
      const res = await fetch(
        `/api/shop/admin/products?id=${id}`,
        { method: "DELETE" }
      );

      if (!res.ok) throw new Error("Бараа нууж чадсангүй");

      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Алдаа");
    }
  }

  function imageUploader(
    title: string,
    field: "images" | "realImages"
  ) {
    return (
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-black">{title}</h3>
          <span className="text-xs text-white/40">
            {form[field].length} зураг
          </span>
        </div>

        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-[#252433] p-5 text-xs font-bold text-white/60 hover:border-violet-400">
          <Upload size={19} />
          {uploading ? "Upload хийж байна..." : "Зураг сонгох"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            disabled={uploading}
            onChange={(e) => {
              void uploadImages(e.target.files, field);
              e.target.value = "";
            }}
            className="hidden"
          />
        </label>

        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {form[field].map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="relative aspect-square overflow-hidden rounded-xl bg-[#252433]"
            >
              <Image
                src={url}
                alt="Барааны зураг"
                fill
                unoptimized
                sizes="100px"
                className="object-contain p-1"
              />

              <button
                type="button"
                onClick={() => removeImage(field, index)}
                className="absolute right-1 top-1 rounded-full bg-red-600 p-1"
                aria-label="Зураг хасах"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#252433] px-4 py-3 text-sm text-white outline-none focus:border-violet-500";

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-7">
      <Link
        href="/shop/admin"
        className="mb-6 inline-flex items-center gap-2 text-xs text-white/50"
      >
        <ArrowLeft size={17} /> Admin
      </Link>

      <div className="mb-7 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">Бараа удирдах</h1>
          <p className="mt-2 text-xs text-white/40">
            Нийт {products.length} бараа
          </p>
        </div>

        <button
          onClick={newProduct}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-xs font-black"
        >
          <Plus size={17} /> Бараа нэмэх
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
          className="mb-8 space-y-6 rounded-3xl border border-violet-400/20 bg-[#1c1b29] p-5 sm:p-7"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black">
              {editingId ? "Бараа засах" : "Шинэ бараа"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg bg-white/10 p-2"
              aria-label="Хаах"
            >
              <X size={18} />
            </button>
          </div>

          <div>
            <label className="mb-2 block text-xs text-white/60">
              Барааны нэр
            </label>
            <input
              required
              maxLength={200}
              value={form.name}
              onChange={(e) => update({ name: e.target.value })}
              className={inputClass}
              placeholder="Жишээ: Волейболын пүүз"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-xs text-white/60">
                Үнэ (₮)
              </label>
              <input
                type="number"
                min={0}
                step={1}
                required
                value={form.price}
                onChange={(e) =>
                  update({ price: Number(e.target.value) })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-xs text-white/60">
                Үлдэгдэл
              </label>
              <input
                type="number"
                min={0}
                step={1}
                required
                value={form.stock}
                onChange={(e) =>
                  update({ stock: Number(e.target.value) })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs text-white/60">
                Ангилал
              </label>
              <select
                required
                value={form.categoryId}
                onChange={(e) =>
                  update({ categoryId: e.target.value })
                }
                className={inputClass}
              >
                <option value="">Ангилал сонгох</option>
                {categories
                  .filter((c) => c.active || c._id === form.categoryId)
                  .map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs text-white/60">
                Барааны чанар
              </label>
              <select
                value={form.quality}
                onChange={(e) =>
                  update({ quality: e.target.value })
                }
                className={inputClass}
              >
                <option value="original">100% ORIGINAL</option>
                <option value="master_copy">MASTER COPY</option>
                <option value="other">БУСАД</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs text-white/60">
              Барааны тайлбар
            </label>
            <textarea
              rows={5}
              maxLength={10000}
              value={form.description}
              onChange={(e) =>
                update({ description: e.target.value })
              }
              className={inputClass}
              placeholder="Материал, хэмжээ, онцлог..."
            />
          </div>

          {imageUploader("Барааны зургууд", "images")}
          {imageUploader("Бодит зургууд", "realImages")}

          <label className="flex items-center gap-3 text-xs font-bold text-white/60">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) =>
                update({ active: e.target.checked })
              }
            />
            Дэлгүүрт харагдах
          </label>

          <button
            type="submit"
            disabled={saving || uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 text-sm font-black disabled:opacity-40"
          >
            <Save size={19} />
            {saving ? "Хадгалж байна..." : "Бараа хадгалах"}
          </button>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {products.map((product) => (
          <div
            key={product._id}
            className="flex gap-4 rounded-2xl border border-white/10 bg-[#1c1b29] p-3"
          >
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#252433]">
              {product.images?.[0] ? (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  unoptimized
                  sizes="96px"
                  className="object-contain p-2"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-white/20">
                  <Package size={30} />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-black">
                {product.name}
              </p>

              <p className="mt-1 text-sm font-bold text-violet-300">
                {money(product.price)}
              </p>

              <p className="mt-1 text-[11px] text-white/40">
                Үлдэгдэл: {product.stock} ·{" "}
                {product.active ? "Идэвхтэй" : "Нуусан"}
              </p>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => editProduct(product)}
                  className="flex items-center gap-1 rounded-lg bg-white/10 px-3 py-2 text-[11px] font-bold"
                >
                  <Pencil size={13} /> Засах
                </button>

                <button
                  onClick={() => remove(product._id)}
                  className="flex items-center gap-1 rounded-lg bg-red-500/10 px-3 py-2 text-[11px] font-bold text-red-400"
                >
                  <Trash2 size={13} /> Нуух
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
