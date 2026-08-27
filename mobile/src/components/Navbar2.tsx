import { NavLink } from "react-router-dom";

type Item = {
  href: string;
  label: string;
};

const items: Item[] = [
  { href: "/news", label: "Мэдээ" },
  { href: "/teams", label: "Багууд" },
  { href: "/schedule", label: "Хуваарь" },
  { href: "/statistics", label: "Статистик" },
  { href: "/standings", label: "Хүснэгт" },
];

export default function Navbar2() {
  return (
    <div className="w-full flex justify-center py-3 px-2">
      <nav
        className="
          bg-black
          border border-gray-700
          rounded-full
          shadow-lg
          px-2
          py-2
          w-full
          max-w-3xl
        "
      >
        <div className="grid grid-cols-5 gap-1">
          {items.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) => `
                text-center
                px-1.5
                py-1.5
                rounded-full
                text-[11px]
                font-medium
                transition
                truncate
                ${
                  isActive
                    ? `
                      text-white
                      bg-gradient-to-r
                      from-[#173B7A]
                      via-[#3346A3]
                      to-[#7C3AED]
                      shadow-[0_0_18px_rgba(80,120,255,0.35)]
                    `
                    : `
                      text-gray-300
                      bg-transparent
                      hover:text-white
                      hover:bg-white/5
                    `
                }
              `}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}