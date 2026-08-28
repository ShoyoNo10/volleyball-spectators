import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { apiUrl } from "../lib/api";
import { authHeaders } from "../lib/auth";
import { getDeviceId } from "../lib/device";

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

type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const months = Number(
    searchParams.get("months") || "1",
  );

  const [loading, setLoading] =
    useState(true);

  const [checking, setChecking] =
    useState(false);

  const [status, setStatus] =
    useState<PaymentStatus>("PENDING");

  const [message, setMessage] =
    useState(
      "Төлбөр хүлээгдэж байна",
    );

  const [data, setData] =
    useState<CreateInvoiceResponse | null>(
      null,
    );

  const packageLabel = useMemo(() => {
    if (months === 1) {
      return "1 сарын эрх";
    }

    if (months === 6) {
      return "6 сарын эрх";
    }

    if (months === 12) {
      return "1 жилийн эрх";
    }

    return `${months} сарын эрх`;
  }, [months]);

  /* ================= CREATE INVOICE ================= */

  useEffect(() => {
    const createInvoice = async () => {
      try {
        setLoading(true);

        const deviceId =
          getDeviceId();

        const res = await fetch(
          apiUrl("/api/qpay/create"),
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",

              "x-client":
                "mobile",

              "x-device-id":
                deviceId,

              ...authHeaders(),
            },

            body: JSON.stringify({
              months,
            }),

            cache: "no-store",
          },
        );

        const result: CreateInvoiceResponse =
          await res.json();

        if (
          !res.ok ||
          result.error
        ) {
          setMessage(
            result.error ||
              "Төлбөр үүсгэхэд алдаа гарлаа",
          );

          setStatus("FAILED");
          return;
        }

        setData(result);

        setStatus("PENDING");

        setMessage(
          "Төлбөр хүлээгдэж байна",
        );
      } catch (error) {
        console.error(
          "QPay create error:",
          error,
        );

        setStatus("FAILED");

        setMessage(
          "Серверийн алдаа гарлаа",
        );
      } finally {
        setLoading(false);
      }
    };

    createInvoice();
  }, [months]);

  /* ================= AUTO CHECK ================= */

  useEffect(() => {
    if (
      !data?.invoiceId ||
      status === "PAID"
    ) {
      return;
    }

    const timer = window.setInterval(
      async () => {
        try {
          const deviceId =
            getDeviceId();

          const res = await fetch(
            apiUrl(
              `/api/qpay/check?invoiceId=${encodeURIComponent(
                data.invoiceId!,
              )}`,
            ),
            {
              method: "GET",

              cache: "no-store",

              headers: {
                "x-client":
                  "mobile",

                "x-device-id":
                  deviceId,

                ...authHeaders(),
              },
            },
          );

          const result =
            await res.json();

          if (
            result?.status ===
            "PAID"
          ) {
            setStatus("PAID");

            setMessage(
              "Төлбөр амжилттай баталгаажлаа",
            );

            window.clearInterval(
              timer,
            );

            sessionStorage.removeItem(
              "me_cache",
            );

            sessionStorage.removeItem(
              "me_cache_at",
            );

            window.dispatchEvent(
              new Event(
                "auth-changed",
              ),
            );

            window.setTimeout(
              () => {
                navigate(
                  "/packages",
                  {
                    replace:
                      true,
                  },
                );
              },
              1200,
            );
          }
        } catch (error) {
          console.error(
            "QPay auto check:",
            error,
          );
        }
      },
      5000,
    );

    return () =>
      window.clearInterval(timer);
  }, [
    data?.invoiceId,
    status,
    navigate,
  ]);

  /* ================= OPEN QPAY ================= */

//   const handleOpenQpay = () => {
//     if (!data?.url) return;

//     window.location.href =
//       data.url;
//   };

  const handleOpenApp = (
    link?: string,
  ) => {
    if (!link) return;

    /*
     * Browser dev дээр window.location.href.
     * Android/iOS native build дээр дараа нь
     * deep-link handling сайжруулж болно.
     */
    window.location.href = link;
  };

  /* ================= MANUAL CHECK ================= */

  const handleCheckPayment =
    async () => {
      if (
        !data?.invoiceId ||
        checking
      ) {
        return;
      }

      try {
        setChecking(true);

        const deviceId =
          getDeviceId();

        const res = await fetch(
          apiUrl(
            `/api/qpay/check?invoiceId=${encodeURIComponent(
              data.invoiceId,
            )}`,
          ),
          {
            method: "GET",

            cache: "no-store",

            headers: {
              "x-client":
                "mobile",

              "x-device-id":
                deviceId,

              ...authHeaders(),
            },
          },
        );

        const result =
          await res.json();

        if (
          result?.status === "PAID"
        ) {
          setStatus("PAID");

          setMessage(
            "Төлбөр амжилттай баталгаажлаа",
          );

          sessionStorage.removeItem(
            "me_cache",
          );

          sessionStorage.removeItem(
            "me_cache_at",
          );

          window.dispatchEvent(
            new Event(
              "auth-changed",
            ),
          );

          window.setTimeout(
            () => {
              navigate(
                "/packages",
                {
                  replace: true,
                },
              );
            },
            1200,
          );

          return;
        }

        if (
          result?.status ===
            "FAILED" ||
          result?.status ===
            "CANCELLED"
        ) {
          setStatus("FAILED");

          setMessage(
            "Төлбөр амжилтгүй эсвэл цуцлагдсан байна",
          );

          return;
        }

        setStatus("PENDING");

        setMessage(
          "Төлбөр хүлээгдэж байна",
        );
      } catch (error) {
        console.error(
          "QPay check error:",
          error,
        );

        setMessage(
          "Төлөв шалгахад алдаа гарлаа",
        );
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
      ? "Төлбөр амжилттай"
      : status === "FAILED"
        ? "Амжилтгүй"
        : "Төлөгдөөгүй";

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <main className="min-h-screen bg-black px-4 py-8 text-white">
        <div className="mx-auto max-w-md">
          <div className="rounded-[28px] border border-white/10 bg-gray-900 p-6">
            <div className="text-lg font-semibold text-gray-300">
              Төлбөр үүсгэж
              байна...
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      className="
        min-h-screen
        w-full
        bg-gradient-to-b
        from-[#020617]
        via-[#020617]
        to-black
        px-3
        py-4
        pb-28
        text-slate-900
      "
    >
      <div
        className="
          mx-auto
          grid
          max-w-md
          gap-4
        "
      >
        {/* PAYMENT STATUS */}

        <section
          className="
            rounded-[24px]
            border
            border-white/10
            bg-gray-900
            p-4
            shadow-2xl
          "
        >
          <div className="mb-4 flex flex-col gap-3">

            <div className="min-w-0">

              <h1 className="text-2xl font-extrabold text-white">
                Төлбөр төлөх
              </h1>

              <p className="mt-1 text-xs text-slate-400">
                Багц:{" "}
                {packageLabel}

                {typeof data?.amount ===
                "number"
                  ? ` • ${data.amount.toLocaleString()}₮`
                  : ""}
              </p>
            </div>

            <div
              className={`
                inline-flex
                w-fit
                items-center
                rounded-full
                border
                px-4
                py-1.5
                text-sm
                font-bold
                ${badgeClass}
              `}
            >
              {badgeText}
            </div>
          </div>

          {/* QPAY MAIN BUTTON */}

          {/* {data?.url && (
            <button
              onClick={
                handleOpenQpay
              }
              className="
                mb-3
                w-full
                rounded-[18px]
                bg-purple-600
                px-4
                py-4
                text-base
                font-black
                text-white
                active:scale-[0.98]
                transition
              "
            >
              QPay нээх
            </button>
          )} */}

          <button
            onClick={
              handleCheckPayment
            }
            disabled={
              !data?.invoiceId ||
              checking
            }
            className="
              w-full
              rounded-[18px]
              border
              border-slate-200
              bg-white
              px-4
              py-3.5
              text-base
              font-bold
              text-slate-900
              transition
              disabled:opacity-50
            "
          >
            {checking
              ? "Шалгаж байна..."
              : "Төлөв шалгах"}
          </button>

          <div
            className="
              mt-3
              rounded-xl
              border
              border-white/10
              bg-black/30
              px-4
              py-3
              text-xs
              text-gray-400
            "
          >
            {message}
          </div>
        </section>

        {/* BANK APPS */}

        <aside
          className="
            rounded-[24px]
            bg-gradient-to-b
            from-[#020617]
            via-[#020617]
            to-black
          "
        >
          <div className="space-y-3">

            {(data?.urls || []).map(
              (app, index) => (
                <button
                  key={`${app.name || "app"}-${index}`}
                  onClick={() =>
                    handleOpenApp(
                      app.link,
                    )
                  }
                  className="
                    flex
                    w-full
                    items-center
                    gap-3
                    rounded-[18px]
                    border
                    border-white/5
                    bg-gray-900
                    px-3
                    py-3
                    text-left
                    active:scale-[0.98]
                    transition
                  "
                >
                  <div
                    className="
                      flex
                      h-12
                      w-12
                      shrink-0
                      items-center
                      justify-center
                      overflow-hidden
                      rounded-xl
                      bg-black/30
                    "
                  >
                    {app.logo ? (
                      <img
                        src={
                          app.logo
                        }
                        alt={
                          app.name ||
                          "bank"
                        }
                        className="
                          h-9
                          w-9
                          rounded-lg
                          object-contain
                        "
                      />
                    ) : (
                      <div className="text-[10px] text-slate-400">
                        logo
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">

                    <div className="truncate text-base font-bold leading-tight text-white">
                      {app.name ||
                        "Төлбөрийн апп"}
                    </div>

                    <div className="mt-0.5 truncate text-sm text-slate-500">
                      {app.description ||
                        ""}
                    </div>
                  </div>
                </button>
              ),
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}