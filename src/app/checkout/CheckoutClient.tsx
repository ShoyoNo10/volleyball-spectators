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

export default function CheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const months = Number(searchParams.get("months") || "1");

  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState<"PENDING" | "PAID" | "FAILED">("PENDING");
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
      } catch {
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
          { cache: "no-store" }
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
      } catch {}
    }, 5000);

    return () => clearInterval(timer);
  }, [data?.invoiceId, router, status, data]);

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
        }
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
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#023a8a_0%,#001133_35%,#00091f_70%,#000814_100%)] px-3 py-4 sm:px-4 sm:py-6 lg:px-6 lg:py-8 text-slate-900">
      <div className="mx-auto grid max-w-7xl gap-4 lg:gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <section className="rounded-[24px] sm:rounded-[28px] lg:rounded-[32px] bg-white/95 p-4 sm:p-5 lg:p-6 shadow-2xl">
          <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Төлбөр төлөх
              </h1>

              <p className="mt-2 break-all text-sm text-slate-500 sm:text-base">
                Захиалгын ID: {data?.invoiceId || "Үүсгэж байна..."}
              </p>

              <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                Багц: {packageLabel}
                {typeof data?.amount === "number"
                  ? ` • ${data.amount.toLocaleString()}₮`
                  : ""}
              </p>
            </div>

            <div
              className={`inline-flex w-fit items-center rounded-full border px-4 py-1.5 text-sm font-bold sm:px-5 sm:py-2 sm:text-base ${badgeClass}`}
            >
              {badgeText}
            </div>
          </div>

          <div className="rounded-[20px] sm:rounded-[24px] lg:rounded-[28px] border border-slate-200 bg-slate-50 px-3 py-4 sm:px-4 sm:py-5 lg:px-4 lg:py-6">
            <div className="mb-4 text-center text-lg font-extrabold text-slate-700 sm:text-xl lg:text-2xl">
              QR код уншуулж төлнө үү
            </div>

            <div className="flex justify-center">
              <div className="rounded-[18px] sm:rounded-[20px] lg:rounded-[24px] border border-slate-200 bg-white p-2 sm:p-3 shadow-sm">
                {loading ? (
                  <div className="flex h-[220px] w-[220px] items-center justify-center text-sm text-slate-400 sm:h-[260px] sm:w-[260px] lg:h-[300px] lg:w-[300px]">
                    QR үүсгэж байна...
                  </div>
                ) : data?.qrImage ? (
                  <img
                    src={`data:image/png;base64,${data.qrImage}`}
                    alt="QPay QR"
                    className="h-[220px] w-[220px] rounded-[14px] object-contain sm:h-[260px] sm:w-[260px] lg:h-[300px] lg:w-[300px] lg:rounded-[16px]"
                  />
                ) : (
                  <div className="flex h-[220px] w-[220px] items-center justify-center text-sm text-slate-400 sm:h-[260px] sm:w-[260px] lg:h-[300px] lg:w-[300px]">
                    QR олдсонгүй
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-3 sm:mt-5 sm:space-y-4 lg:mt-6">
            <button
              onClick={handleOpenQpay}
              disabled={!data?.url}
              className="w-full rounded-[16px] sm:rounded-[18px] lg:rounded-[20px] bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-3.5 text-base font-bold text-white shadow-lg transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50 sm:px-6 sm:py-4 sm:text-lg lg:py-5 lg:text-xl"
            >
              QPay линкээр төлөх
            </button>

            <button
              onClick={handleCheckPayment}
              disabled={!data?.invoiceId || checking}
              className="w-full rounded-[16px] sm:rounded-[18px] lg:rounded-[20px] border border-slate-200 bg-white px-4 py-3.5 text-base font-bold text-slate-900 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:px-6 sm:py-4 sm:text-lg lg:py-5 lg:text-xl"
            >
              {checking ? "Шалгаж байна..." : "Төлөв шалгах"}
            </button>

            <div className="rounded-[14px] sm:rounded-[16px] lg:rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:px-5 sm:py-4 sm:text-base lg:text-lg">
              {message}
            </div>
          </div>
        </section>

        <aside className="rounded-[24px] sm:rounded-[28px] lg:rounded-[32px] bg-white/95 p-4 sm:p-5 lg:p-6 shadow-2xl">
          <div className="mb-4 sm:mb-5 lg:mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Бусад төлбөрийн сувгууд
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 sm:mt-2 sm:text-base">
              Доорх аппуудын аль нэгээр төлөх боломжтой
            </p>
          </div>

          <div className="space-y-3 sm:space-y-4">
            {(data?.urls || []).map((app, index) => (
              <button
                key={`${app.name || "app"}-${index}`}
                onClick={() => handleOpenApp(app.link)}
                className="flex w-full items-center gap-3 rounded-[18px] sm:gap-4 sm:rounded-[20px] lg:rounded-[22px] border border-slate-200 bg-slate-50 px-3 py-3 text-left transition hover:bg-slate-100 sm:px-4 sm:py-4"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm sm:h-14 sm:w-14 sm:rounded-2xl lg:h-16 lg:w-16">
                  {app.logo ? (
                    <img
                      src={app.logo}
                      alt={app.name || "bank"}
                      className="h-8 w-8 rounded-lg object-contain sm:h-9 sm:w-9 lg:h-11 lg:w-11"
                    />
                  ) : (
                    <div className="text-[10px] text-slate-400 sm:text-xs">logo</div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="truncate text-base font-bold leading-tight text-slate-900 sm:text-lg lg:text-2xl">
                    {app.name || "Төлбөрийн апп"}
                  </div>
                  <div className="mt-0.5 truncate text-sm text-slate-500 sm:text-[15px] lg:text-lg">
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