"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type PaymentApp = {
  name?: string;
  description?: string;
  logo?: string;
  link?: string;
};

type CreateInvoiceResponse = {
  invoiceId?: string;
  qrText?: string;
  qrImage?: string;
  url?: string;
  urls?: PaymentApp[];
  amount?: number;
  months?: number;
  status?: string;
  error?: string;
};

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const months = Number(searchParams.get("months") || "1");

  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState<"PENDING" | "PAID" | "FAILED">(
    "PENDING",
  );
  const [message, setMessage] = useState("Төлбөр хүлээгдэж байна");
  const [data, setData] = useState<CreateInvoiceResponse | null>(null);

  const packageLabel = useMemo(() => {
    if (months === 1) return "1 сарын эрх";
    if (months === 6) return "6 сарын эрх";
    if (months === 12) return "1 жилийн эрх";
    return `${months} сарын эрх`;
  }, [months]);

  useEffect(() => {
    const createInvoice = async () => {
      try {
        setLoading(true);

        const res = await fetch("/api/qpay/create", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ months }),
          credentials: "include",
          cache: "no-store",
        });

        const result: CreateInvoiceResponse = await res.json();

        if (!res.ok || result.error) {
          setMessage(result.error || "Төлбөр үүсгэхэд алдаа гарлаа");
          setStatus("FAILED");
          return;
        }

        setData(result);
        setStatus("PENDING");
        setMessage("Төлбөр хүлээгдэж байна");
      } catch (error) {
        setStatus("FAILED");
        setMessage("Серверийн алдаа гарлаа");
      } finally {
        setLoading(false);
      }
    };

    createInvoice();
  }, [months]);

  useEffect(() => {
    if (!data?.invoiceId || status === "PAID") return;

    const timer = setInterval(async () => {
      try {
        if (!data?.invoiceId) return;

        const res = await fetch(
          `/api/qpay/check?invoiceId=${encodeURIComponent(data.invoiceId)}`,
          { cache: "no-store" },
        );

        const result = await res.json();

        if (result?.status === "PAID") {
          setStatus("PAID");
          setMessage("Төлбөр амжилттай баталгаажлаа");
          clearInterval(timer);

          setTimeout(() => {
            router.push("/profile");
          }, 1200);
        }
      } catch {
        // ignore
      }
    }, 5000);

    return () => clearInterval(timer);
  }, [data?.invoiceId, router, status]);

  const handleOpenQpay = () => {
    if (data?.url) {
      window.location.href = data.url;
    }
  };

  const handleOpenApp = (link?: string) => {
    if (!link) return;
    window.location.href = link;
  };

  const handleCheckPayment = async () => {
    if (!data?.invoiceId || checking) return;

    try {
      setChecking(true);

      const res = await fetch(
        `/api/qpay/check?invoiceId=${encodeURIComponent(data.invoiceId)}`,
        {
          method: "GET",
          cache: "no-store",
        },
      );

      const result = await res.json();

      if (result?.status === "PAID") {
        setStatus("PAID");
        setMessage("Төлбөр амжилттай баталгаажлаа");

        setTimeout(() => {
          router.push("/profile");
        }, 1200);
        return;
      }

      if (result?.status === "FAILED" || result?.status === "CANCELLED") {
        setStatus("FAILED");
        setMessage("Төлбөр амжилтгүй эсвэл цуцлагдсан байна");
        return;
      }

      setStatus("PENDING");
      setMessage("Төлбөр хүлээгдэж байна");
    } catch {
      setMessage("Төлөв шалгахад алдаа гарлаа");
    } finally {
      setChecking(false);
    }
  };

  const badgeClass =
    status === "PAID"
      ? "bg-green-50 text-green-700 border-green-200"
      : status === "FAILED"
        ? "bg-red-50 text-red-700 border-red-200"
        : "bg-amber-50 text-amber-700 border-amber-200";

  const badgeText =
    status === "PAID"
      ? "Төлөгдсөн"
      : status === "FAILED"
        ? "Амжилтгүй"
        : "Хүлээгдэж байна";

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#023a8a_0%,#001133_35%,#00091f_70%,#000814_100%)] px-4 py-8 text-slate-900">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.1fr_1fr]">
        <section className="rounded-[32px] bg-white/95 p-6 shadow-2xl">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900">
                Төлбөр төлөх
              </h1>
              <p className="mt-2 text-base text-slate-500">
                Захиалгын ID: {data?.invoiceId || "Үүсгэж байна..."}
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Багц: {packageLabel}
                {typeof data?.amount === "number"
                  ? ` • ${data.amount.toLocaleString()}₮`
                  : ""}
              </p>
            </div>

            <div
              className={`inline-flex items-center rounded-full border px-5 py-2 text-base font-bold ${badgeClass}`}
            >
              {badgeText}
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-slate-50 px-4 py-6">
            <div className="mb-5 text-center text-2xl font-extrabold text-slate-700">
              QR код уншуулж төлнө үү
            </div>

            <div className="flex justify-center">
              <div className="rounded-[24px] border border-slate-200 bg-white p-3 shadow-sm">
                {loading ? (
                  <div className="flex h-[300px] w-[300px] items-center justify-center text-slate-400">
                    QR үүсгэж байна...
                  </div>
                ) : data?.qrImage ? (
                  <img
                    src={`data:image/png;base64,${data.qrImage}`}
                    alt="QPay QR"
                    className="h-[300px] w-[300px] rounded-[16px] object-contain"
                  />
                ) : (
                  <div className="flex h-[300px] w-[300px] items-center justify-center text-slate-400">
                    QR олдсонгүй
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <button
              onClick={handleOpenQpay}
              disabled={!data?.url}
              className="w-full rounded-[20px] bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-5 text-xl font-bold text-white shadow-lg transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
            >
              QPay линкээр төлөх
            </button>

            <button
              onClick={handleCheckPayment}
              disabled={!data?.invoiceId || checking}
              className="w-full rounded-[20px] border border-slate-200 bg-white px-6 py-5 text-xl font-bold text-slate-900 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {checking ? "Шалгаж байна..." : "Төлөв шалгах"}
            </button>

            <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-5 py-4 text-lg text-slate-600">
              {message}
            </div>
          </div>
        </section>

        <aside className="rounded-[32px] bg-white/95 p-6 shadow-2xl">
          <div className="mb-6">
            <h2 className="text-3xl font-extrabold text-slate-900">
              Бусад төлбөрийн сувгууд
            </h2>
            <p className="mt-2 text-base text-slate-500">
              Доорх аппуудын аль нэгээр төлөх боломжтой
            </p>
          </div>

          <div className="space-y-4">
            {(data?.urls || []).map((app, index) => (
              <button
                key={`${app.name || "app"}-${index}`}
                onClick={() => handleOpenApp(app.link)}
                className="flex w-full items-center gap-4 rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4 text-left transition hover:bg-slate-100"
              >
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm">
                  {app.logo ? (
                    <img
                      src={app.logo}
                      alt={app.name || "bank"}
                      className="h-11 w-11 rounded-xl object-contain"
                    />
                  ) : (
                    <div className="text-xs text-slate-400">logo</div>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="truncate text-2xl font-bold text-slate-900">
                    {app.name || "Төлбөрийн апп"}
                  </div>
                  <div className="truncate text-lg text-slate-500">
                    {app.description || ""}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
