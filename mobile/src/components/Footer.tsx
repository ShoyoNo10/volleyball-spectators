import { NavLink } from "react-router-dom";
import {
  House,
  TvMinimalPlay,
  Gem,
} from "lucide-react";

const items = [
  {
    href: "/news",
    label: "Нүүр",
    Icon: House,
  },
  {
    href: "/live",
    label: "Шууд үзэх",
    Icon: TvMinimalPlay,
  },
  {
    href: "/packages",
    label: "Pro эрх",
    Icon: Gem,
  },
];

export default function Footer() {
  return (
    <footer
      className="
        fixed
        bottom-0
        left-0
        right-0
        z-50
        bg-black
        border-t
        border-gray-700
      "
    >
      <div
        className="
          max-w-md
          mx-auto
          flex
          justify-around
          py-2
          pb-[calc(0.5rem+env(safe-area-inset-bottom))]
        "
      >
        {items.map(({ href, label, Icon }) => (
          <NavLink
            key={href}
            to={href}
            className={({ isActive }) => `
              flex
              flex-col
              items-center
              gap-0.5
              px-3
              py-1
              text-xs
              transition
              ${
                isActive
                  ? "text-white"
                  : "text-gray-400"
              }
            `}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </footer>
  );
}