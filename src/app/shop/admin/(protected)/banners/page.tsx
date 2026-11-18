
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ImagePlus,
  Save,
  Trash2,
  Pencil,
  Loader2,
  UploadCloud,
  X,
  ExternalLink,
} from "lucide-react";

type Banner = {
  _id: string;
  title: string;
  subtitle: string;
  buttonText: string;
  image: string;
  productId: string;
  active: boolean;
  sortOrder: number;
};

type Product = {
  _id: string;
  name: string;
  images?: string[];
};

type BannerForm = Omit<Banner, "_id">;

const initialForm: BannerForm = {
  title: "",
  subtitle: "",
  buttonText: "Бараа үзэх",
  image: "",
  productId: "",
  active: true,
  sortOrder: 0,
};

const fieldClass =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#292c3a] px-4 py-3 text-sm text-white outline-none focus:border-blue-400";

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<BannerForm>(initialForm);

  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    const [bannerRes, productRes] = await Promise.all([
      fetch("/api/shop/admin/banners", {
        cache: "no-store",
      }),
      fetch("/api/shop/products", {
        cache: "no-store",
      }),
    ]);

    if (!bannerRes.ok || !productRes.ok) {
      throw new Error("Мэдээлэл татаж чадсангүй");
    }

    const bannerData = await bannerRes.json();
    const productData = await productRes.json();

    setBanners(
      Array.isArray(bannerData) ? bannerData : []
    );
    setProducts(
      Array.isArray(productData) ? productData : []
    );
  }

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        await loadData();
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Алдаа гарлаа"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void init();

    return () => {
      active = false;
    };
  }, []);

  function update<K extends keyof BannerForm>(
    key: K,
    value: BannerForm[K]
  ) {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  }



async function uploadImage(file: File) {
  setUploading(true);
  setError("");
  setSuccess("");

  try {
    const data = new FormData();
    data.append("file", file);

    const res = await fetch("/api/shop/admin/upload", {
      method: "POST",
      body: data,
    });

    const contentType = res.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      throw new Error(`Upload API алдаа (${res.status})`);
    }

    const result = await res.json();

    if (!res.ok || !result.url) {
      throw new Error(
        result.error || "Зураг upload хийж чадсангүй"
      );
    }

    update("image", result.url);
    setSuccess("Зураг амжилттай upload хийгдлээ");
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Зураг upload хийхэд алдаа гарлаа"
    );
  } finally {
    setUploading(false);
  }
}



  async function saveBanner(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (uploading || saving) return;

    if (!form.image) {
      setError("Эхлээд зургаа upload хийнэ үү");
      return;
    }

    if (!form.productId) {
      setError("Бараагаа сонгоно уу");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(
        "/api/shop/admin/banners",
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            ...(editingId ? { id: editingId } : {}),
          }),
        }
      );

      const result = await res.json();

      if (!res.ok) {
        throw new Error(
          result.error || "Хадгалж чадсангүй"
        );
      }

      setForm(initialForm);
      setEditingId("");

      await loadData();
      setSuccess("Баннер амжилттай хадгалагдлаа");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Алдаа гарлаа"
      );
    } finally {
      setSaving(false);
    }
  }

  function startEdit(banner: Banner) {
    setEditingId(banner._id);

    setForm({
      title: banner.title,
      subtitle: banner.subtitle,
      buttonText: banner.buttonText,
      image: banner.image,
      productId: String(banner.productId),
      active: banner.active,
      sortOrder: banner.sortOrder,
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function cancelEdit() {
    setEditingId("");
    setForm(initialForm);
    setError("");
  }

  async function deleteBanner(id: string) {
    if (!window.confirm("Энэ баннерыг устгах уу?")) {
      return;
    }

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(
        `/api/shop/admin/banners?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Устгаж чадсангүй"
        );
      }

      await loadData();
      setSuccess("Баннер устгагдлаа");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Алдаа гарлаа"
      );
    } finally {
      setDeletingId("");
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 pb-28 pt-7 text-white">
      <Link
        href="/shop/admin"
        className="inline-flex items-center gap-2 text-sm text-white/50"
      >
        <ArrowLeft size={17} />
        Админ руу буцах
      </Link>

      <div className="mt-7 flex items-center gap-3">
        <div className="rounded-2xl bg-blue-500/15 p-3 text-blue-400">
          <ImagePlus size={25} />
        </div>

        <div>
          <h1 className="text-2xl font-black">
            Shop Banner
          </h1>
          <p className="mt-1 text-xs text-white/50">
            Нүүр хуудасны баннер удирдах
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          {success}
        </div>
      )}

      <form
        onSubmit={saveBanner}
        className="mt-6 space-y-5 rounded-2xl border border-white/10 bg-[#1b1e2b] p-5"
      >
        <h2 className="text-lg font-black">
          {editingId
            ? "Баннер засах"
            : "Шинэ баннер нэмэх"}
        </h2>

        {/* IMAGE UPLOAD */}
        <div>
          <p className="mb-2 text-xs font-semibold text-white/60">
            Баннерын зураг
          </p>

          {form.image ? (
            <div className="relative aspect-[16/8] overflow-hidden rounded-2xl border border-white/10 bg-[#252838]">
              <Image
                src={form.image}
                alt="Banner preview"
                fill
                unoptimized
                sizes="600px"
                className="object-cover"
              />

              <button
                type="button"
                onClick={() => update("image", "")}
                className="absolute right-3 top-3 rounded-full bg-black/70 p-2"
                aria-label="Зураг арилгах"
              >
                <X size={17} />
              </button>
            </div>
          ) : (
            <label className="flex aspect-[16/7] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-blue-400/30 bg-[#252838] text-center transition hover:border-blue-400/70">
              {uploading ? (
                <Loader2
                  size={32}
                  className="animate-spin text-blue-400"
                />
              ) : (
                <UploadCloud
                  size={34}
                  className="text-blue-400"
                />
              )}

              <span className="mt-3 text-sm font-bold">
                {uploading
                  ? "Зураг upload хийж байна..."
                  : "Зураг сонгох"}
              </span>

              <span className="mt-1 text-xs text-white/40">
                JPG, PNG, WEBP · 8MB хүртэл
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploading}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];

                  if (file) {
                    void uploadImage(file);
                  }

                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>

        {/* TITLE */}
        <label className="block text-xs font-semibold text-white/60">
          Баннерын гарчиг
          <input
            required
            maxLength={120}
            value={form.title}
            onChange={(e) =>
              update("title", e.target.value)
            }
            placeholder="Summer Sale"
            className={fieldClass}
          />
        </label>

        {/* SUBTITLE */}
        <label className="block text-xs font-semibold text-white/60">
          Тайлбар
          <textarea
            rows={2}
            maxLength={240}
            value={form.subtitle}
            onChange={(e) =>
              update("subtitle", e.target.value)
            }
            placeholder="40% хүртэл хямдрал"
            className={fieldClass}
          />
        </label>

        {/* BUTTON */}
        <label className="block text-xs font-semibold text-white/60">
          Товчны текст
          <input
            required
            maxLength={40}
            value={form.buttonText}
            onChange={(e) =>
              update("buttonText", e.target.value)
            }
            placeholder="Бараа үзэх"
            className={fieldClass}
          />
        </label>

        {/* PRODUCT SELECT */}
        <label className="block text-xs font-semibold text-white/60">
          Баннер дарахад нээгдэх бараа
          <select
            required
            value={form.productId}
            onChange={(e) =>
              update("productId", e.target.value)
            }
            className={fieldClass}
          >
            <option value="">
              Бараа сонгох
            </option>

            {products.map((product) => (
              <option
                key={product._id}
                value={product._id}
              >
                {product.name}
              </option>
            ))}
          </select>
        </label>

        {/* ORDER */}
        <label className="block text-xs font-semibold text-white/60">
          Баннерын дараалал
          <input
            type="number"
            min={0}
            value={form.sortOrder}
            onChange={(e) =>
              update(
                "sortOrder",
                Number(e.target.value)
              )
            }
            className={fieldClass}
          />
        </label>

        {/* ACTIVE */}
        <label className="flex items-center gap-3 text-sm font-semibold text-white/70">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) =>
              update("active", e.target.checked)
            }
            className="h-4 w-4 accent-blue-500"
          />
          Баннерыг идэвхтэй харуулах
        </label>

        {/* SAVE */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving || uploading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#168fff] to-[#a33ee7] px-5 py-3.5 text-sm font-black disabled:opacity-40"
          >
            {saving ? (
              <Loader2
                size={18}
                className="animate-spin"
              />
            ) : (
              <Save size={18} />
            )}

            {editingId
              ? "Засварыг хадгалах"
              : "Баннер нэмэх"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-xl bg-white/10 px-4 text-sm font-bold"
            >
              Болих
            </button>
          )}
        </div>
      </form>

      {/* EXISTING BANNERS */}
      <section className="mt-9">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-black">
            Нэмсэн баннерууд
          </h2>

          <span className="text-xs text-white/40">
            {banners.length} баннер
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center p-10">
            <Loader2
              size={25}
              className="animate-spin text-blue-400"
            />
          </div>
        ) : banners.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#1b1e2b] p-10 text-center text-sm text-white/40">
            Одоогоор баннер байхгүй байна
          </div>
        ) : (
          <div className="space-y-3">
            {banners.map((banner) => (
              <div
                key={banner._id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#1b1e2b]"
              >
                <div className="relative aspect-[16/6] bg-[#252838]">
                  <Image
                    src={banner.image}
                    alt={banner.title}
                    fill
                    unoptimized
                    sizes="700px"
                    className="object-cover"
                  />
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-black">
                        {banner.title}
                      </h3>

                      <p className="mt-1 text-xs text-white/45">
                        {banner.subtitle}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        banner.active
                          ? "bg-emerald-500/10 text-emerald-300"
                          : "bg-white/10 text-white/40"
                      }`}
                    >
                      {banner.active
                        ? "Идэвхтэй"
                        : "Нуугдсан"}
                    </span>
                  </div>

                  <p className="mt-3 text-[11px] text-white/40">
                    Дараалал: {banner.sortOrder}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(banner)}
                      className="flex items-center gap-2 rounded-lg bg-blue-500/15 px-3 py-2 text-xs font-bold text-blue-300"
                    >
                      <Pencil size={14} />
                      Засах
                    </button>

                    <button
                      type="button"
                      disabled={deletingId === banner._id}
                      onClick={() =>
                        void deleteBanner(banner._id)
                      }
                      className="flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-xs font-bold text-red-300 disabled:opacity-40"
                    >
                      {deletingId === banner._id ? (
                        <Loader2
                          size={14}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={14} />
                      )}
                      Устгах
                    </button>

                    <Link
                      href={`/shop/product/${banner.productId}`}
                      target="_blank"
                      className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs font-bold text-white/60"
                    >
                      <ExternalLink size={14} />
                      Бараа
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
