"use client";

import Image from "next/image";
import { useRef, useState, type MouseEvent } from "react";
import { Icon } from "./icons";

const previews = {
  dashboard: {
    title: "Dashboard",
    src: "/marketing/dashboard.png",
    alt: "Dashboard do ZenTask com volume de chamados, status e tempo médio de resolução",
  },
  kanban: {
    title: "Kanban",
    src: "/marketing/kanban.png",
    alt: "Quadro Kanban do ZenTask com chamados em aberto de manutenção e TI",
  },
};

export function Preview({ view }: { view: keyof typeof previews }) {
  const { title, src, alt } = previews[view];
  const viewer = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(false);

  function open() {
    viewer.current?.showModal();
    viewer.current?.scrollTo(0, 0);
  }

  function toggleZoom(event: MouseEvent<HTMLButtonElement>) {
    const photo = event.currentTarget;
    const rect = photo.getBoundingClientRect();
    const x = event.detail ? event.clientX - rect.left : rect.width / 2;
    const y = event.detail ? event.clientY - rect.top : rect.height / 2;
    setZoom(!zoom);
    requestAnimationFrame(() => {
      const delta = photo.offsetWidth / rect.width - 1;
      viewer.current?.scrollBy(x * delta, y * delta);
    });
  }

  return (
    <>
      {view === "dashboard" && (
        <div className="chrome">
          <span className="address">
            <Icon name="lock" />
            ZenTask · Painel de chamados
          </span>
          <button
            type="button"
            className="zoom"
            aria-label="Ampliar dashboard"
            aria-haspopup="dialog"
            onClick={open}
          >
            <Icon name="expand" />
          </button>
        </div>
      )}
      <button
        type="button"
        className="crop"
        aria-label={"Ver imagem completa do " + title}
        aria-haspopup="dialog"
        onClick={open}
      >
        <Image
          src={src}
          width={1376}
          height={984}
          alt={alt}
          unoptimized
          loading={view === "dashboard" ? "eager" : "lazy"}
          fetchPriority={view === "dashboard" ? "high" : "auto"}
        />
      </button>
      <dialog
        ref={viewer}
        aria-label={title}
        onClose={() => setZoom(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="viewer-bar">
          <span>{title}</span>
          <button
            type="button"
            className="close"
            aria-label="Fechar imagem"
            onClick={() => viewer.current?.close()}
          >
            <Icon name="plus" />
          </button>
        </div>
        <button
          type="button"
          className={zoom ? "viewer-image full" : "viewer-image"}
          aria-label="Alternar zoom"
          aria-pressed={zoom}
          onClick={toggleZoom}
        >
          <Image src={src} width={1376} height={984} alt={alt} unoptimized />
        </button>
      </dialog>
    </>
  );
}
