"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useRouter } from "next/navigation";

type Banner = {
  _id: string;
  image: string;
  title: string;
  link: string;
  active: boolean;
  order: number;
};

type BannerForm = {
  image: string;
  title: string;
  link: string;
  active: boolean;
  order: number;
};

const emptyForm: BannerForm = {
  image: "",
  title: "",
  link: "",
  active: true,
  order: 0,
};

export default function AdminBanners() {
  const [banners, setBanners] = useState<Banner[]>([]);

  const [form, setForm] =
    useState<BannerForm>(emptyForm);

  const [editForm, setEditForm] =
    useState<BannerForm>(emptyForm);

  const [bannerFile, setBannerFile] =
    useState<File | null>(null);

  const [
    editBannerFile,
    setEditBannerFile,
  ] = useState<File | null>(null);

  const [uploading, setUploading] =
    useState(false);

  const [savingEdit, setSavingEdit] =
    useState(false);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const router = useRouter();

  /* =====================================================
     ADMIN AUTH
  ===================================================== */

  useEffect(() => {
    if (!localStorage.getItem("adminAuth")) {
      router.push("/admin/login");
    }
  }, [router]);

  /* =====================================================
     LOAD
  ===================================================== */

  const load = useCallback(async () => {
    try {
      const res = await fetch(
        "/api/admin/banners",
        {
          cache: "no-store",
        },
      );

      const data = await res.json();

      setBanners(
        Array.isArray(data) ? data : [],
      );
    } catch {
      setBanners([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /* =====================================================
     EXISTING UPLOAD
     Танай одоо байгаа /api/upload/logo
  ===================================================== */

  const uploadImage = async (
    file: File,
  ): Promise<string> => {
    const fd = new FormData();

    fd.append("file", file);

    const res = await fetch(
      "/api/upload/logo",
      {
        method: "POST",
        body: fd,
      },
    );

    if (!res.ok) {
      throw new Error("Upload failed");
    }

    const data = await res.json();

    const url =
      data?.url ??
      data?.secure_url ??
      data?.secureUrl;

    if (!url) {
      throw new Error(
        "Upload url not found",
      );
    }

    return url as string;
  };

  /* =====================================================
     ADD
  ===================================================== */

  const addBanner = async () => {
    if (!bannerFile && !form.image) {
      alert("Banner зураг сонгоно уу");
      return;
    }

    try {
      setUploading(true);

      let image = form.image;

      if (bannerFile) {
        image =
          await uploadImage(bannerFile);
      }

      const res = await fetch(
        "/api/banners",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            ...form,
            image,
          }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data?.message ||
            "Create failed",
        );
      }

      setForm(emptyForm);
      setBannerFile(null);

      await load();
    } catch (error) {
      console.error(error);

      alert(
        "Banner нэмэхэд алдаа гарлаа",
      );
    } finally {
      setUploading(false);
    }
  };

  /* =====================================================
     DELETE
  ===================================================== */

  const remove = async (id: string) => {
    if (!confirm("Banner устгах уу?")) {
      return;
    }

    try {
      await fetch("/api/banners", {
        method: "DELETE",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          id,
        }),
      });

      await load();
    } catch (error) {
      console.error(error);
    }
  };

  /* =====================================================
     ACTIVE / HIDE
  ===================================================== */

  const toggleActive = async (
    banner: Banner,
  ) => {
    try {
      const res = await fetch(
        "/api/banners",
        {
          method: "PATCH",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            id: banner._id,
            active: !banner.active,
          }),
        },
      );

      if (!res.ok) {
        throw new Error(
          "Toggle failed",
        );
      }

      await load();
    } catch (error) {
      console.error(error);
    }
  };

  /* =====================================================
     EDIT OPEN
  ===================================================== */

  const openEditor = (
    banner: Banner,
  ) => {
    setEditingId(banner._id);

    setEditBannerFile(null);

    setEditForm({
      image: banner.image || "",
      title: banner.title || "",
      link: banner.link || "",
      active: banner.active ?? true,
      order: banner.order || 0,
    });
  };

  /* =====================================================
     EDIT CLOSE
  ===================================================== */

  const closeEditor = () => {
    setEditingId(null);

    setEditBannerFile(null);

    setEditForm(emptyForm);
  };

  /* =====================================================
     EDIT SAVE
  ===================================================== */

  const saveEdit = async () => {
    if (!editingId) return;

    try {
      setSavingEdit(true);

      let image =
        editForm.image;

      if (editBannerFile) {
        image =
          await uploadImage(
            editBannerFile,
          );
      }

      if (!image) {
        alert(
          "Banner зураг хэрэгтэй",
        );

        return;
      }

      const res = await fetch(
        "/api/banners",
        {
          method: "PATCH",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            id: editingId,
            ...editForm,
            image,
          }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data?.message ||
            "Update failed",
        );
      }

      closeEditor();

      await load();
    } catch (error) {
      console.error(error);

      alert(
        "Banner засахад алдаа гарлаа",
      );
    } finally {
      setSavingEdit(false);
    }
  };

  /* =====================================================
     CURRENT EDITING
  ===================================================== */

  const editingBanner = useMemo(
    () =>
      banners.find(
        (b) =>
          b._id === editingId,
      ) || null,
    [banners, editingId],
  );

  /* =====================================================
     STYLES
  ===================================================== */

  const card =
    "bg-white rounded-2xl shadow-sm border border-black/10";

  const label =
    "block text-sm font-bold text-black mb-1";

  const input =
    "w-full border border-black/20 bg-white text-black placeholder:text-gray-500 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-black/20";

  const btn =
    "px-4 py-2 rounded-xl font-bold transition disabled:opacity-50";

  const btnPrimary =
    `${btn} bg-black text-white hover:opacity-90`;

  const btnSoft =
    `${btn} bg-gray-100 text-black border border-black/10 hover:bg-gray-200`;

  const btnDanger =
    `${btn} bg-red-600 text-white hover:opacity-90`;

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div className="min-h-screen bg-gray-100">
      <div
        className="
          mx-auto
          max-w-6xl
          space-y-6
          p-4
          md:p-6
        "
      >
        {/* HEADER */}

        <div>
          <h1 className="text-3xl font-extrabold text-black">
            Админ — Banner
          </h1>

          <div className="text-sm text-gray-600">
            News page-ийн дээр харагдах
            banner зургуудыг удирдана.
          </div>
        </div>

        {/* =================================================
            ADD FORM
        ================================================= */}

        <div
          className={`${card} space-y-4 p-4`}
        >
          <div className="text-lg font-extrabold text-black">
            ➕ Banner нэмэх
          </div>

          <div
            className="
              grid
              grid-cols-1
              md:grid-cols-2
              gap-4
            "
          >
            {/* IMAGE */}

            <div className="md:col-span-2">
              <label className={label}>
                Banner зураг
              </label>

              <div
                className="
                  rounded-xl
                  border
                  border-black/10
                  bg-gray-50
                  p-3
                "
              >
                <input
                  type="file"
                  accept="image/*"
                  className="
                    block
                    w-full
                    text-sm
                    text-black
                  "
                  onChange={(e) =>
                    setBannerFile(
                      e.target
                        .files?.[0] ||
                        null,
                    )
                  }
                />

                <div className="mt-2 text-xs text-gray-500">
                  Өргөн banner зураг
                  ашиглаарай. Жишээ:
                  1920×500.
                </div>

                {bannerFile && (
                  <div className="mt-2 text-sm font-bold text-green-600">
                    ✓{" "}
                    {bannerFile.name}
                  </div>
                )}
              </div>
            </div>

            {/* TITLE */}

            <div>
              <label className={label}>
                Нэр
              </label>

              <input
                className={input}
                placeholder="Ж: VolleyLive"
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    title:
                      e.target.value,
                  }))
                }
              />
            </div>

            {/* LINK */}

            <div>
              <label className={label}>
                Link
              </label>

              <input
                className={input}
                placeholder="/live эсвэл https://..."
                value={form.link}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    link:
                      e.target.value,
                  }))
                }
              />
            </div>

            {/* ORDER */}

            <div>
              <label className={label}>
                Дараалал
              </label>

              <input
                type="number"
                className={input}
                value={form.order}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    order: Number(
                      e.target.value,
                    ),
                  }))
                }
              />
            </div>

            {/* ACTIVE */}

            <div>
              <label className={label}>
                Төлөв
              </label>

              <select
                className={input}
                value={
                  form.active
                    ? "active"
                    : "hidden"
                }
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    active:
                      e.target
                        .value ===
                      "active",
                  }))
                }
              >
                <option value="active">
                  ACTIVE
                </option>

                <option value="hidden">
                  HIDDEN
                </option>
              </select>
            </div>
          </div>

          <button
            disabled={uploading}
            onClick={addBanner}
            className={btnPrimary}
          >
            {uploading
              ? "Оруулж байна..."
              : "➕ Banner нэмэх"}
          </button>
        </div>

        {/* =================================================
            LIST
        ================================================= */}

        <div
          className={`${card} overflow-hidden`}
        >
          <div
            className="
              flex
              items-center
              justify-between
              border-b
              border-black/10
              px-4
              py-3
            "
          >
            <div className="text-lg font-extrabold text-black">
              Banner жагсаалт
            </div>

            <div className="text-sm text-gray-600">
              {banners.length} banner
            </div>
          </div>

          <div className="divide-y divide-black/10">
            {banners.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-600">
                Banner алга.
              </div>
            ) : (
              banners.map(
                (banner) => (
                  <div
                    key={
                      banner._id
                    }
                    className="
                      flex
                      flex-col
                      md:flex-row
                      md:items-center
                      justify-between
                      gap-4
                      px-4
                      py-4
                    "
                  >
                    <div
                      className="
                        flex
                        min-w-0
                        flex-1
                        gap-4
                      "
                    >
                      {/* IMAGE */}

                      <div
                        className="
                          relative
                          aspect-[16/5]
                          w-44
                          md:w-56
                          shrink-0
                          overflow-hidden
                          rounded-xl
                          border
                          border-black/10
                          bg-gray-100
                        "
                      >
                        {banner.image ? (
                          <img
                            src={
                              banner.image
                            }
                            alt={
                              banner.title ||
                              "banner"
                            }
                            className="
                              absolute
                              inset-0
                              h-full
                              w-full
                              object-cover
                            "
                          />
                        ) : (
                          <div
                            className="
                              flex
                              h-full
                              w-full
                              items-center
                              justify-center
                              text-xs
                              text-gray-500
                            "
                          >
                            NO IMAGE
                          </div>
                        )}
                      </div>

                      {/* INFO */}

                      <div className="min-w-0 flex-1">
                        <div className="font-extrabold text-black">
                          {banner.title ||
                            "Нэргүй banner"}
                        </div>

                        <div className="mt-1 text-sm text-gray-600">
                          Order:{" "}
                          {
                            banner.order
                          }
                        </div>

                        <div className="mt-1">
                          <span
                            className={`
                              rounded-full
                              px-2.5
                              py-1
                              text-xs
                              font-bold

                              ${
                                banner.active
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }
                            `}
                          >
                            {banner.active
                              ? "ACTIVE"
                              : "HIDDEN"}
                          </span>
                        </div>

                        {banner.link && (
                          <div
                            className="
                              mt-2
                              max-w-md
                              truncate
                              text-xs
                              text-blue-600
                            "
                          >
                            {
                              banner.link
                            }
                          </div>
                        )}
                      </div>
                    </div>

                    {/* BUTTONS */}

                    <div
                      className="
                        flex
                        shrink-0
                        flex-wrap
                        gap-2
                      "
                    >
                      <button
                        onClick={() =>
                          toggleActive(
                            banner,
                          )
                        }
                        className={
                          btnSoft
                        }
                      >
                        {banner.active
                          ? "🙈 Нуух"
                          : "👁 Харуулах"}
                      </button>

                      <button
                        onClick={() =>
                          openEditor(
                            banner,
                          )
                        }
                        className={
                          btnSoft
                        }
                      >
                        ✏️ Засах
                      </button>

                      <button
                        onClick={() =>
                          remove(
                            banner._id,
                          )
                        }
                        className={
                          btnDanger
                        }
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                ),
              )
            )}
          </div>
        </div>

        {/* =================================================
            EDIT MODAL
        ================================================= */}

        {editingId && (
          <div
            className="
              fixed
              inset-0
              z-50

              flex
              items-center
              justify-center

              bg-black/70

              p-4
            "
          >
            <div
              className="
                max-h-[90vh]
                w-full
                max-w-3xl

                overflow-y-auto

                rounded-2xl
                bg-white
              "
            >
              {/* HEADER */}

              <div
                className="
                  border-b
                  border-black/10
                  px-5
                  py-4
                "
              >
                <div className="text-lg font-extrabold text-black">
                  Banner засах
                </div>

                <div className="text-sm text-gray-600">
                  {editingBanner
                    ? editingBanner.title ||
                      "Нэргүй banner"
                    : "..."}
                </div>
              </div>

              {/* BODY */}

              <div className="space-y-4 p-5">
                {/* CURRENT IMAGE */}

                {editForm.image && (
                  <div>
                    <label
                      className={
                        label
                      }
                    >
                      Одоогийн зураг
                    </label>

                    <div
                      className="
                        relative
                        aspect-[16/5]
                        w-full
                        overflow-hidden
                        rounded-xl
                        bg-gray-100
                      "
                    >
                      <img
                        src={
                          editForm.image
                        }
                        alt="banner"
                        className="
                          absolute
                          inset-0
                          h-full
                          w-full
                          object-cover
                        "
                      />
                    </div>
                  </div>
                )}

                {/* NEW IMAGE */}

                <div>
                  <label
                    className={
                      label
                    }
                  >
                    Шинэ зураг
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    className="block w-full text-sm text-black"
                    onChange={(e) =>
                      setEditBannerFile(
                        e.target
                          .files?.[0] ||
                          null,
                      )
                    }
                  />

                  {editBannerFile && (
                    <div className="mt-2 text-sm font-bold text-green-600">
                      ✓{" "}
                      {
                        editBannerFile.name
                      }
                    </div>
                  )}
                </div>

                <div
                  className="
                    grid
                    grid-cols-1
                    md:grid-cols-2
                    gap-3
                  "
                >
                  <div>
                    <label
                      className={
                        label
                      }
                    >
                      Нэр
                    </label>

                    <input
                      className={
                        input
                      }
                      value={
                        editForm.title
                      }
                      onChange={(
                        e,
                      ) =>
                        setEditForm(
                          (p) => ({
                            ...p,
                            title:
                              e
                                .target
                                .value,
                          }),
                        )
                      }
                    />
                  </div>

                  <div>
                    <label
                      className={
                        label
                      }
                    >
                      Link
                    </label>

                    <input
                      className={
                        input
                      }
                      value={
                        editForm.link
                      }
                      onChange={(
                        e,
                      ) =>
                        setEditForm(
                          (p) => ({
                            ...p,
                            link:
                              e
                                .target
                                .value,
                          }),
                        )
                      }
                    />
                  </div>

                  <div>
                    <label
                      className={
                        label
                      }
                    >
                      Дараалал
                    </label>

                    <input
                      type="number"
                      className={
                        input
                      }
                      value={
                        editForm.order
                      }
                      onChange={(
                        e,
                      ) =>
                        setEditForm(
                          (p) => ({
                            ...p,
                            order:
                              Number(
                                e
                                  .target
                                  .value,
                              ),
                          }),
                        )
                      }
                    />
                  </div>

                  <div>
                    <label
                      className={
                        label
                      }
                    >
                      Төлөв
                    </label>

                    <select
                      className={
                        input
                      }
                      value={
                        editForm.active
                          ? "active"
                          : "hidden"
                      }
                      onChange={(
                        e,
                      ) =>
                        setEditForm(
                          (p) => ({
                            ...p,
                            active:
                              e
                                .target
                                .value ===
                              "active",
                          }),
                        )
                      }
                    >
                      <option value="active">
                        ACTIVE
                      </option>

                      <option value="hidden">
                        HIDDEN
                      </option>
                    </select>
                  </div>
                </div>
              </div>

              {/* FOOTER */}

              <div
                className="
                  flex
                  justify-end
                  gap-2

                  border-t
                  border-black/10

                  px-5
                  py-4
                "
              >
                <button
                  className={
                    btnSoft
                  }
                  onClick={
                    closeEditor
                  }
                >
                  Болих
                </button>

                <button
                  className={
                    btnPrimary
                  }
                  onClick={
                    saveEdit
                  }
                  disabled={
                    savingEdit
                  }
                >
                  {savingEdit
                    ? "Хадгалж байна..."
                    : "Хадгалах"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}