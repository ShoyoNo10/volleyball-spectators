const FACEBOOK_URL =
  "https://www.facebook.com/profile.php?id=61574986497630&mibextid=wwXIfr&rdid=uX0HztH4V2lLE6AF&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1DJ8E7gJN4%2F%3Fmibextid%3DwwXIfr#";

const INSTAGRAM_URL =
  "https://www.instagram.com/clutchsports_mongolia?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==";

/* =========================
   FACEBOOK ICON
========================= */

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.414c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.974h-1.513c-1.49 0-1.956.931-1.956 1.887v2.259h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

/* =========================
   INSTAGRAM ICON
========================= */

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="5"
        ry="5"
      />

      <path d="M16 11.37a4 4 0 1 1-7.75 1.5 4 4 0 0 1 7.75-1.5z" />

      <line
        x1="17.5"
        y1="6.5"
        x2="17.51"
        y2="6.5"
      />
    </svg>
  );
}

export default function ContactPage() {
  const openExternal = (url: string) => {
    window.open(
      url,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div
      className="
        fixed inset-0
        bg-black
        flex items-center justify-center
        p-4 pb-24
        overflow-hidden
      "
    >
      <div className="relative w-full max-w-sm">

        {/* GLOW */}

        <div
          className="
            absolute -inset-10
            rounded-[40px]
            bg-purple-600/30
            blur-3xl
            animate-pulse
            pointer-events-none
          "
        />

        <div
          className="
            absolute -inset-10
            rounded-[40px]
            bg-blue-500/20
            blur-3xl
            animate-pulse
            pointer-events-none
          "
        />

        {/* CARD */}

        <div
          className="
            relative
            bg-black
            border border-white/10
            rounded-3xl
            p-6
            text-white
            shadow-2xl
          "
        >
          <h1
            className="
              text-center
              text-2xl
              font-bold
              mb-2
              tracking-wide
            "
          >
            Холбогдох
          </h1>

          <p
            className="
              text-center
              text-sm
              text-gray-400
              mb-6
            "
          >
            Доорх товчлууруудаар бидэнтэй шууд
            холбогдоорой
          </p>

          <div className="space-y-4">

            {/* FACEBOOK */}

            <button
              type="button"
              onClick={() =>
                openExternal(FACEBOOK_URL)
              }
              className="
                flex items-center justify-center
                gap-3
                w-full
                py-3
                rounded-xl
                font-bold
                tracking-wide
                bg-blue-600
                active:bg-blue-500
                active:scale-[0.98]
                transition
              "
            >
              <FacebookIcon />

              <span>
                Facebook хуудас
              </span>
            </button>

            {/* INSTAGRAM */}

            <button
              type="button"
              onClick={() =>
                openExternal(INSTAGRAM_URL)
              }
              className="
                flex items-center justify-center
                gap-3
                w-full
                py-3
                rounded-xl
                font-bold
                tracking-wide
                bg-gradient-to-r
                from-pink-600
                via-purple-600
                to-orange-500
                active:scale-[0.98]
                transition
              "
            >
              <InstagramIcon />

              <span>
                Instagram
              </span>
            </button>
          </div>

          <div
            className="
              text-center
              text-[10px]
              text-gray-500
              mt-6
            "
          >
            © 2026 ClutchSports Mongolia • All Rights Reserved
          </div>
        </div>
      </div>
    </div>
  );
}