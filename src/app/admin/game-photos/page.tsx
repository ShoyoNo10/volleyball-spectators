"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type Game = {
  _id: string;
  week?: string;
  description?: string;
  teamA: {
    name: string;
    logo?: string;
  };
  teamB: {
    name: string;
    logo?: string;
  };
};

type GamePhoto = {
  _id: string;
  gameId: string;
  imageUrl: string;
};

export default function AdminGamePhotosPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [selectedGameId, setSelectedGameId] = useState("");
  const [photos, setPhotos] = useState<GamePhoto[]>([]);
  const [files, setFiles] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadGames() {
    const res = await fetch("/api/schedule");
    const data = await res.json();
    setGames(data);

    if (data.length > 0) {
      setSelectedGameId(data[0]._id);
    }
  }

  async function loadPhotos(gameId: string) {
    if (!gameId) return;

    const res = await fetch(`/api/game-photos?gameId=${gameId}`);
    const data = await res.json();
    setPhotos(data);
  }

  useEffect(() => {
    loadGames();
  }, []);

  useEffect(() => {
    if (selectedGameId) {
      loadPhotos(selectedGameId);
    }
  }, [selectedGameId]);

  async function handleUpload() {
    if (!selectedGameId) {
      alert("Тоглолт сонгоно уу");
      return;
    }

    if (!files || files.length === 0) {
      alert("Зураг сонгоно уу");
      return;
    }

    const formData = new FormData();
    formData.append("gameId", selectedGameId);

    Array.from(files).forEach((file) => {
      formData.append("images", file);
    });

    setLoading(true);

    try {
      const res = await fetch("/api/game-photos", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Upload алдаа гарлаа");
        return;
      }

      setFiles(null);

      const input = document.getElementById("photoInput") as HTMLInputElement | null;
      if (input) input.value = "";

      await loadPhotos(selectedGameId);
      alert("Зураг амжилттай нэмэгдлээ");
    } catch (err) {
      console.error(err);
      alert("Upload хийхэд алдаа гарлаа");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    const ok = confirm("Энэ зургийг устгах уу?");
    if (!ok) return;

    const res = await fetch(`/api/game-photos/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Устгахад алдаа гарлаа");
      return;
    }

    await loadPhotos(selectedGameId);
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-black">Game Photos</h1>
        <p className="mt-2 text-sm text-gray-500">
          Тоглолт сонгоод 15-20 зураг зэрэг upload хийж болно.
        </p>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow border">
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <div>
            <label className="mb-2 block text-sm font-bold text-gray-700">
              Тоглолт сонгох
            </label>

            <select
              value={selectedGameId}
              onChange={(e) => setSelectedGameId(e.target.value)}
              className="w-full rounded-xl text-black border px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              {games.map((game) => (
                <option key={game._id} value={game._id}>
                  {game.week ? `${game.week} - ` : ""}
                  {game.teamA.name} vs {game.teamB.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-gray-700">
              Зураг сонгох
            </label>

            <input
              id="photoInput"
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setFiles(e.target.files)}
              className="w-full rounded-xl border px-4 py-3 text-sm"
            />
          </div>

          <button
            onClick={handleUpload}
            disabled={loading}
            className="rounded-xl bg-black px-6 py-3 text-sm font-bold text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {loading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black">Оруулсан зургууд</h2>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-bold text-black">
            {photos.length} зураг
          </span>
        </div>

        {photos.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-10 text-center text-gray-500">
            Энэ тоглолт дээр зураг байхгүй байна.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo) => (
              <div
                key={photo._id}
                className="overflow-hidden rounded-2xl bg-white shadow border"
              >
                <div className="relative aspect-[4/5] bg-gray-100">
                  <Image
                    src={photo.imageUrl}
                    alt="game photo"
                    fill
                    className="object-cover"
                  />
                </div>

                <button
                  onClick={() => handleDelete(photo._id)}
                  className="w-full bg-red-600 py-2 text-sm font-bold text-white hover:bg-red-700"
                >
                  Устгах
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}