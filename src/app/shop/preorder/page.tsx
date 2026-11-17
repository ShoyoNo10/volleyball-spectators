"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Package,
  CreditCard,
} from "lucide-react";

type Variant = {
  _id?: string;
  color?: string;
  size?: string;
  price?: number | null;
};
type Product = {
  _id: string;
  name: string;
  price: number;
  salePrice?: number | null;
  images?: string[];
  availability?: string;
  active?: boolean;
  variants?: Variant[];
  hasColors?: boolean;
  hasSizes?: boolean;
};
type BankUrl = {
  name?: string;
  description?: string;
  logo?: string;
  link?: string;
};
type Invoice = {
  orderId: string;
  invoiceId: string;
  qrImage?: string;
  qrText?: string;
  url?: string;
  urls?: BankUrl[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  depositAmount: number;
  remainingAmount: number;
};
const money = (n: number) => `${Math.round(n).toLocaleString("en-US")}₮`;
const field =
  "w-full rounded-xl border border-white/10 bg-[#252433] px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-violet-400";

function Checkout() {
  const params = useSearchParams();
  const productId = params.get("productId") || "";
  const variantId = params.get("variantId") || "";
  const quantity = Number(params.get("quantity") || "1");
  const validQty =
    Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= 100;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [method, setMethod] = useState<"pickup" | "delivery">("pickup");
  const [creating, setCreating] = useState(false);
  const [checking, setChecking] = useState(false);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [paid, setPaid] = useState(false);
  const [review, setReview] = useState(false);

  useEffect(() => {
    if (!/^[0-9a-f]{24}$/i.test(productId) || !validQty) {
      setLoading(false);
      setError("Барааны холбоос буруу байна");
      return;
    }
    let cancelled = false;
    fetch(`/api/shop/products/${productId}`, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error("Бараа олдсонгүй");
        return (await r.json()) as Product;
      })
      .then((p) => {
        if (!cancelled) setProduct(p);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message || "Бараа ачаалж чадсангүй");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productId, validQty]);

  const variant = product?.variants?.find((v) => v._id === variantId);
  const requiresVariant = Boolean(product?.hasColors || product?.hasSizes);
  const validProduct = Boolean(
    product &&
    product.availability === "preorder" &&
    (!requiresVariant || variant) &&
    (requiresVariant || !variantId),
  );
  const unitPrice = useMemo(() => {
    if (!product) return 0;
    const discounted =
      typeof product.salePrice === "number" &&
      product.salePrice >= 0 &&
      product.salePrice < product.price
        ? product.salePrice
        : product.price;
    return variant?.price != null ? variant.price : discounted;
  }, [product, variant]);
  const subtotal = unitPrice * (validQty ? quantity : 0);
  const deliveryFee = method === "delivery" ? 10000 : 0;
  const total = subtotal + deliveryFee;
  const deposit = Math.ceil(total / 2);

  async function createOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validProduct || !validQty || creating || invoice) return;
    setError("");
    setCreating(true);
    try {
      const response = await fetch("/api/shop/preorder/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          ...(variantId ? { variantId } : {}),
          quantity,
          deliveryMethod: method,
          customer: { name, phone, address, note },
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Invoice үүсгэж чадсангүй");
      setInvoice(data as Invoice);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Алдаа гарлаа");
    } finally {
      setCreating(false);
    }
  }

  async function checkPayment() {
    if (!invoice || checking) return;
    setChecking(true);
    setError("");
    try {
      const response = await fetch("/api/shop/preorder/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: invoice.orderId,
          invoiceId: invoice.invoiceId,
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Төлбөр шалгаж чадсангүй");
      if (data.status === "REVIEW_REQUIRED") {
        setReview(true);
        return;
      }
      if (
        data.status === "DEPOSIT_PAID" ||
        data.status === "FULLY_PAID" ||
        data.status === "PAID" ||
        data.depositStatus === "PAID"
      ) {
        setPaid(true);
        return;
      }
      setError(
        "Төлбөр хараахан баталгаажаагүй байна. Төлсний дараа дахин шалгана уу.",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Алдаа гарлаа");
    } finally {
      setChecking(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 pb-28 pt-7 text-white">
      <Link
        href={productId ? `/shop/product/${productId}` : "/shop"}
        className="mb-6 inline-flex items-center gap-2 text-sm text-white/60"
      >
        <ArrowLeft size={17} /> Буцах
      </Link>
      <h1 className="text-2xl font-black">Preorder захиалга</h1>
      <p className="mt-2 text-sm text-white/50">
        Эхлээд 50%-ийг QPay-аар төлнө. Бараа ирсний дараа үлдэгдэл 50%-ийг
        төлнө.
      </p>
      {loading ? (
        <div className="mt-7 animate-pulse rounded-2xl bg-white/5 p-12" />
      ) : !validProduct ? (
        <div className="mt-7 rounded-2xl border border-white/10 bg-[#1c1b29] p-5 text-sm text-amber-300">
          {error || "Энэ бараанд preorder хийх боломжгүй байна"}
        </div>
      ) : (
        <>
          <section className="mt-6 rounded-2xl border border-white/10 bg-[#1c1b29] p-5">
            <div className="flex items-start gap-3">
              <Package className="mt-1 shrink-0 text-violet-300" size={23} />
              <div>
                <p className="font-bold">{product!.name}</p>
                <p className="mt-1 text-xs text-white/50">
                  {variant?.color ? `Өнгө: ${variant.color} · ` : ""}
                  {variant?.size ? `Размер: ${variant.size} · ` : ""}
                  {quantity} ширхэг
                </p>
              </div>
            </div>
            <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm">
              <div className="flex justify-between text-white/60">
                <span>Барааны дүн</span>
                <span>{money(subtotal)}</span>
              </div>
              <div className="flex justify-between text-white/60">
                <span>Хүргэлт</span>
                <span>{money(deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Нийт</span>
                <span>{money(total)}</span>
              </div>
              <div className="flex justify-between font-black text-violet-300">
                <span>Одоо төлөх 50%</span>
                <span>{money(deposit)}</span>
              </div>
              <div className="flex justify-between text-white/70">
                <span>Дараа төлөх үлдэгдэл</span>
                <span>{money(total - deposit)}</span>
              </div>
            </div>
          </section>
          {paid ? (
            <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-6 text-center">
              <CheckCircle2
                className="mx-auto mb-3 text-emerald-400"
                size={38}
              />
              <h2 className="font-black">Урьдчилгаа төлөгдлөө!</h2>
              <p className="mt-2 text-sm text-white/60">
                Захиалгын дугаар: {invoice?.orderId}. Бараа ирсний дараа
                үлдэгдэл төлбөрийн мэдээллийг авна.
              </p>
            </div>
          ) : review ? (
            <div className="mt-6 rounded-xl bg-amber-400/10 p-5 text-sm text-amber-200">
              Төлбөрийг гараар тулгах шаардлагатай байна. Давтан төлбөр хийхгүй,
              захиалгын дугаараа хадгална уу: {invoice?.orderId}
            </div>
          ) : invoice ? (
            <section className="mt-6 rounded-2xl border border-white/10 bg-[#1c1b29] p-5">
              <h2 className="font-black">
                QPay урьдчилгаа · {money(invoice.depositAmount)}
              </h2>
              <p className="mt-2 break-all text-xs text-white/50">
                Захиалгын дугаар: {invoice.orderId}
              </p>
              {invoice.qrImage && (
                <img
                  className="mx-auto my-5 h-56 w-56 rounded-xl bg-white p-2 object-contain"
                  src={`data:image/png;base64,${invoice.qrImage.replace(/^data:image\/\w+;base64,/, "")}`}
                  alt="QPay QR"
                />
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {invoice.urls
                  ?.filter((u) => u.link)
                  .map((u, i) => (
                    <a
                      key={i}
                      href={u.link}
                      className="rounded-xl border border-white/10 bg-[#252433] px-4 py-3 text-xs font-bold"
                    >
                      {u.name || u.description || "Банк"}
                    </a>
                  ))}
                {invoice.url && (
                  <a
                    href={invoice.url}
                    className="rounded-xl border border-white/10 bg-[#252433] px-4 py-3 text-xs font-bold"
                  >
                    QPay нээх
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={checkPayment}
                disabled={checking}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-4 text-sm font-black disabled:opacity-50"
              >
                {checking && <Loader2 className="animate-spin" size={17} />}
                Төлбөр шалгах
              </button>
            </section>
          ) : (
            <form
              onSubmit={createOrder}
              className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-[#1c1b29] p-5"
            >
              <h2 className="font-black">Захиалагчийн мэдээлэл</h2>
              <input
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Нэр"
                className={field}
              />
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Утасны дугаар"
                className={field}
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMethod("pickup")}
                  className={`rounded-xl border p-3 text-sm ${method === "pickup" ? "border-violet-400 bg-violet-500/20" : "border-white/10"}`}
                >
                  Өөрөө авах
                </button>
                <button
                  type="button"
                  onClick={() => setMethod("delivery")}
                  className={`rounded-xl border p-3 text-sm ${method === "delivery" ? "border-violet-400 bg-violet-500/20" : "border-white/10"}`}
                >
                  Хүргэлт
                </button>
              </div>
              {method === "delivery" && (
                <textarea
                  required
                  minLength={5}
                  maxLength={500}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Хүргэлтийн хаяг"
                  className={field}
                  rows={3}
                />
              )}
              <textarea
                value={note}
                maxLength={1000}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Нэмэлт тайлбар (заавал биш)"
                className={field}
                rows={2}
              />
              <button
                type="submit"
                disabled={
                  creating || (method === "delivery" && subtotal < 50000)
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 text-sm font-black disabled:opacity-40"
              >
                {creating ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <CreditCard size={18} />
                )}
                50% урьдчилгаа төлөх · {money(deposit)}
              </button>
              {method === "delivery" && subtotal < 50000 && (
                <p className="text-xs text-amber-300">
                  Хүргэлтийн доод дүн 50,000₮
                </p>
              )}
            </form>
          )}
        </>
      )}
      {error && validProduct && (
        <p className="mt-4 rounded-xl bg-amber-400/10 p-3 text-sm text-amber-200">
          {error}
        </p>
      )}
    </main>
  );
}
export default function PreorderPage() {
  return (
    <Suspense
      fallback={<div className="p-8 text-white/60">Уншиж байна...</div>}
    >
      <Checkout />
    </Suspense>
  );
}
