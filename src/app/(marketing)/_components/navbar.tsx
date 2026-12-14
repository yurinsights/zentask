"use client";

import { useEffect, useRef, useState } from "react";
import { Logo, NavigationLinks, repositoryUrl } from "./navigation";
import { Icon } from "./icons";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function close() {
      setOpen(false);
    }
    function onClick(event: MouseEvent) {
      if (!toggle.current?.contains(event.target as Node)) close();
    }
    function onFocus(event: FocusEvent) {
      if (!bar.current?.contains(event.target as Node)) close();
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        toggle.current?.focus();
      }
    }
    const mobile = matchMedia("(max-width: 780px)");
    mobile.addEventListener("change", close);
    document.addEventListener("click", onClick);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      mobile.removeEventListener("change", close);
      document.removeEventListener("click", onClick);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header>
      <div ref={bar} className={open ? "bar wrap open" : "bar wrap"}>
        <Logo />
        <button
          className="toggle"
          type="button"
          ref={toggle}
          onClick={() => setOpen(!open)}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="links"
        >
          <Icon name="menu" />
          <Icon name="plus" />
        </button>
        <nav id="links" aria-label="Navegação principal">
          <NavigationLinks />
        </nav>
        <a className="zen-action github" href={repositoryUrl}>
          <Icon name="github" />
          Ver no GitHub
          <Icon name="up-right" />
        </a>
      </div>
    </header>
  );
}
