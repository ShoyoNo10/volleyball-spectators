"use client";

import { useState } from "react";

export default function DeleteAccountPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleDelete = async () => {
    if (!username || !password) {
      setMessage("Хэрэглэгчийн нэр болон нууц үгээ оруулна уу.");
      return;
    }

    const confirmed = window.confirm(
      "Бүртгэл болон холбогдох мэдээллээ устгахдаа итгэлтэй байна уу?"
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setMessage("");

      const res = await fetch("/api/delete-account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data?.error || "Бүртгэл устгахад алдаа гарлаа.");
        return;
      }

      setMessage(
        "Таны бүртгэл болон холбогдох мэдээллийг устгах хүсэлт амжилттай биеллээ."
      );

      setUsername("");
      setPassword("");
    } catch {
      setMessage("Сервертэй холбогдоход алдаа гарлаа.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <div className="mx-auto max-w-2xl px-5 py-12 sm:px-8">
        <h1 className="text-3xl font-bold">Бүртгэл устгах</h1>

        <p className="mt-4 text-gray-600">
          Энэ хуудсаар та VolleyLive бүртгэл болон түүнтэй холбоотой хувийн
          мэдээллээ устгах боломжтой.
        </p>

        <div className="mt-8 rounded-2xl border border-gray-200 p-6">
          <label className="block text-sm font-medium">
            Хэрэглэгчийн нэр
          </label>

          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
            placeholder="Username"
          />

          <label className="mt-5 block text-sm font-medium">
            Нууц үг
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
            placeholder="Password"
          />

          <button
            onClick={handleDelete}
            disabled={loading}
            className="mt-6 w-full rounded-lg bg-red-600 px-4 py-3 font-semibold text-white disabled:opacity-50"
          >
            {loading ? "Устгаж байна..." : "Бүртгэлээ устгах"}
          </button>

          {message && (
            <p className="mt-4 text-sm text-gray-700">{message}</p>
          )}
        </div>

        <div className="mt-8 space-y-4 text-sm leading-6 text-gray-600">
          <h2 className="text-lg font-semibold text-gray-900">
            Ямар мэдээлэл устах вэ?
          </h2>

          <p>
            Бүртгэл устгагдсанаар хэрэглэгчийн account мэдээлэл, Pro эрхийн
            төлөв, төхөөрөмжтэй холбоотой мэдээлэл болон тухайн хэрэглэгчтэй
            холбогдох үйлчилгээний мэдээллийг устгах боломжтой.
          </p>

          <p>
            Хууль, төлбөр тооцоо, аюулгүй байдал болон маргаан шийдвэрлэх
            шаардлагаар тодорхой гүйлгээний бүртгэлийг шаардлагатай хугацаанд
            хадгалж болохыг анхаарна уу.
          </p>

          <p>
            Хэрэв бүртгэл устгахтай холбоотой асуудал гарвал VolleyLive-ийн
            support email хаягаар холбоо барина уу.
          </p>
        </div>
      </div>
    </main>
  );
}