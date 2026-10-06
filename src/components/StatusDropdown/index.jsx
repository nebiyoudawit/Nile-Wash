import { useState, useRef, useEffect } from "react";

import { ChevronDown } from "lucide-react";
import "./index.css";
import { t } from "../../i18n";


const STATUS_CONFIG = {

  new: {

    label: t("New"),

    bg: "#ede9fe",

    text: "#6d28d9",

    border: "#c4b5fd",

    hover: "#ddd6fe",

  },

  washing: {

    label: t("Washing"),

    bg: "#FDE68A",

    text: "#334155",

    border: "#ffff",

    hover: "#bfdbfe",

  },

  ready: {

    label: t("Ready"),

    bg: "#d1fae5",

    text: "#065f46",

    border: "#6ee7b7",

    hover: "#a7f3d0",

  },

  delivered: {

    label: t("Delivered"),

    bg: "#f1f5f9",

    text: "#1A1A1A ",

    border: "#94a3b8",

    hover: "#bfdbfe",

  },

  canceled: {

    label: t("Canceled"),

    bg: "#fee2e2",

    text: "#991b1b",

    border: "#fca5a5",

    hover: "#fecaca",

  },

};


const STATUS_ORDER = ["new", "washing", "ready", "delivered", "canceled"];

// An order only moves one step forward, or gets canceled before delivery
const NEXT_STATUS = { new: "washing", washing: "ready", ready: "delivered" };

const allowedFrom = (current) =>
  STATUS_ORDER.filter(
    (status) =>
      status === current ||
      status === NEXT_STATUS[current] ||
      (status === "canceled" && current !== "delivered"),
  );


export function StatusDropdown({ value, onChange, size = "md", align = "down" }) {

  const [open, setOpen] = useState(false);


  const ref = useRef(null);


  const config = STATUS_CONFIG[value] || STATUS_CONFIG.new;


  useEffect(() => {

    const handleClick = (e) => {

      if (ref.current && !ref.current.contains(e.target)) setOpen(false);

    };


    document.addEventListener("mousedown", handleClick);


    return () => document.removeEventListener("mousedown", handleClick);

  }, []);


  const sizeClasses =

    size === "sm"

      ? { padding: "px-3 py-1", text: "text-[11px]", icon: 11 }

      : { padding: "px-3.5 py-1.5", text: "text-xs", icon: 12 };


  const handleSelect = (statusKey) => {

    setOpen(false);


    if (statusKey !== value) {

      onChange(statusKey);

    }

  };


  return (

    <div className="relative inline-block" ref={ref}>



      <button

        type="button"

        onClick={(e) => {

          e.stopPropagation();

          setOpen((o) => !o);

        }}

        className={`inline-flex items-center gap-1.5 ${sizeClasses.padding} rounded-full font-semibold uppercase tracking-wider ${sizeClasses.text} cursor-pointer transition-colors duration-150 focus:outline-none`}

        style={{

          backgroundColor: config.bg,

          color: config.text,

          border: `1px solid ${config.border}`,

        }}

      >

        <span>{config.label}</span>

        <ChevronDown

          size={sizeClasses.icon}

          strokeWidth={2.5}

          className={`transition-transform duration-200 ${

            open ? "rotate-180" : ""

          }`}

        />

      </button>


      {open && (

        <div

          className={`status-dropdown-menu status-menu absolute left-0 min-w-[140px] bg-white rounded-lg shadow-lg border border-slate-200 overflow-visible z-50 ${

            align === "up" ? "bottom-full mb-1.5" : "top-full mt-1.5"

          }`}

          onClick={(e) => e.stopPropagation()}

        >

          <div className="py-1">

            {allowedFrom(value).map((statusKey) => {

              const opt = STATUS_CONFIG[statusKey];

              const isActive = statusKey === value;


              return (

                <button

                  key={statusKey}

                  type="button"

                  onMouseDown={(e) => {

                    e.preventDefault();

                    e.stopPropagation();

                    handleSelect(statusKey);

                  }}

                  className="w-full flex items-center px-3 py-2 text-left transition-colors duration-150"

                  style={{

                    backgroundColor: isActive ? opt.bg : "transparent",

                    color: opt.text,

                  }}

                  onMouseEnter={(e) => {

                    if (!isActive)

                      e.currentTarget.style.backgroundColor = opt.hover;

                  }}

                  onMouseLeave={(e) => {

                    if (!isActive)

                      e.currentTarget.style.backgroundColor = "transparent";

                  }}

                >

                  <span className="text-xs font-semibold uppercase tracking-wider">

                    {opt.label}

                  </span>

                </button>

              );

            })}

          </div>

        </div>

      )}

    </div>

  );

}


export { STATUS_CONFIG, STATUS_ORDER };
