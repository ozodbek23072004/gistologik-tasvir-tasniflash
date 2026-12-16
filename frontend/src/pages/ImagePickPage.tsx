import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";

import { CloseIcon, PlusIcon, SpinnerIcon, TrashIcon, UploadIcon } from "@/components/icons";
import { ThemeMenu } from "@/components/layout/ThemeMenu";
import { formatBytes } from "@/lib/format";
import { ACCEPT, MAX_FILES, MAX_FILE_BYTES, inspectImage, type PickedImage } from "@/lib/image";

interface Notice {
  id: number;
  text: string;
}

let noticeId = 0;

export function ImagePickPage() {
  const [items, setItems] = useState<PickedImage[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const urlsRef = useRef(new Set<string>());

  // Komponent yopilganda barcha object URL'lar bo'shatiladi.
  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const xabar = useCallback((text: string) => {
    const notice = { id: ++noticeId, text };
    setNotices((list) => [...list.slice(-3), notice]);
    setTimeout(() => setNotices((list) => list.filter((item) => item.id !== notice.id)), 6000);
  }, []);

  const qoshish = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;

      setBusy(true);
      try {
        const mavjud = new Set(items.map((item) => `${item.file.name}|${item.file.size}`));
        const yangilar: PickedImage[] = [];

        for (const file of files) {
          if (items.length + yangilar.length >= MAX_FILES) {
            xabar(`Bir vaqtda ko'pi bilan ${MAX_FILES} ta rasm.`);
            break;
          }
          const kalit = `${file.name}|${file.size}`;
          if (mavjud.has(kalit)) {
            xabar(`"${file.name}" allaqachon tanlangan.`);
            continue;
          }
          mavjud.add(kalit);

          const natija = await inspectImage(file);
          if ("error" in natija) {
            xabar(`"${file.name}": ${natija.error}`);
            continue;
          }

          const url = URL.createObjectURL(file);
          urlsRef.current.add(url);
          yangilar.push({
            id: `${kalit}|${file.lastModified}`,
            file,
            url,
            width: natija.width,
            height: natija.height,
          });
        }

        if (yangilar.length > 0) setItems((list) => [...list, ...yangilar]);
      } finally {
        setBusy(false);
      }
    },
    [items, xabar],
  );

  const olibTashlash = useCallback((id: string) => {
    setItems((list) => {
      const topilgan = list.find((item) => item.id === id);
      if (topilgan) {
        URL.revokeObjectURL(topilgan.url);
        urlsRef.current.delete(topilgan.url);
      }
      return list.filter((item) => item.id !== id);
    });
  }, []);

  const hammasiniTozalash = useCallback(() => {
    items.forEach((item) => {
      URL.revokeObjectURL(item.url);
      urlsRef.current.delete(item.url);
    });
    setItems([]);
    setNotices([]);
  }, [items]);

  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    void qoshish(files);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    void qoshish(Array.from(event.dataTransfer.files ?? []));
  }

  function onDragEnter(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    dragDepth.current += 1;
    setDragging(true);
  }

  function onDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    dragDepth.current -= 1;
    if (dragDepth.current <= 0) setDragging(false);
  }

  const jamiHajm = items.reduce((sum, item) => sum + item.file.size, 0);

  return (
    <main className="flex min-h-screen justify-center px-4 py-8 sm:py-14">
      <div className="fade-up flex w-full max-w-3xl flex-col gap-5 sm:gap-6">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-gradient font-display text-xl font-extrabold tracking-tight sm:text-3xl">
              Gistologik tasvirni yuklash
            </h1>
            <p className="mt-1.5 text-[13px] leading-snug text-sub sm:text-sm">
              Bir yoki bir nechta rasm tanlang — model tahlili va Grad-CAM xaritasi shu asosda quriladi.
            </p>
          </div>
          <ThemeMenu />
        </header>

        <section className="surface rounded-2xl p-4 sm:rounded-3xl sm:p-6">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            multiple
            onChange={onInputChange}
            className="sr-only"
            tabIndex={-1}
          />

          <div
            role="button"
            tabIndex={0}
            aria-label="Rasm tanlash yoki bu yerga tashlash"
            onClick={() => inputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDrop={onDrop}
            onDragOver={(event) => event.preventDefault()}
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-4 text-center transition outline-none focus-visible:border-accent ${
              items.length > 0 ? "py-6 sm:py-8" : "py-12 sm:py-16"
            } ${dragging ? "border-accent bg-accent-soft" : "border-line bg-surface-2 hover:border-accent/60"}`}
          >
            <span className="grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent sm:h-14 sm:w-14">
              {busy ? <SpinnerIcon className="h-5 w-5" /> : <UploadIcon className="h-5 w-5 sm:h-6 sm:w-6" />}
            </span>
            <span className="text-[13px] font-semibold text-ink sm:text-sm">
              {busy ? "Tekshirilmoqda..." : "Rasmlarni bu yerga tashlang yoki bosing"}
            </span>
            <span className="text-[11px] text-muted sm:text-xs">
              PNG, JPG, WEBP · har biri {formatBytes(MAX_FILE_BYTES)} gacha · {MAX_FILES} tagacha
            </span>
          </div>

          {notices.length > 0 && (
            <ul className="mt-3 space-y-1">
              {notices.map((notice) => (
                <li
                  key={notice.id}
                  role="alert"
                  className="rounded-lg bg-negative/10 px-3 py-2 text-[11px] font-medium text-negative-text sm:text-xs"
                >
                  {notice.text}
                </li>
              ))}
            </ul>
          )}

          {items.length > 0 && (
            <>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                <p className="tnum text-xs font-medium text-sub">
                  {items.length} ta rasm · {formatBytes(jamiHajm)}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-hover"
                  >
                    <PlusIcon className="h-3.5 w-3.5" /> Qo'shish
                  </button>
                  <button
                    type="button"
                    onClick={hammasiniTozalash}
                    className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-sub transition hover:bg-hover hover:text-negative-text"
                  >
                    <TrashIcon className="h-3.5 w-3.5" /> Tozalash
                  </button>
                </div>
              </div>

              <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 md:grid-cols-4">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="group relative overflow-hidden rounded-xl border border-line bg-surface-2"
                  >
                    <img
                      src={item.url}
                      alt={item.file.name}
                      loading="lazy"
                      className="aspect-square w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => olibTashlash(item.id)}
                      aria-label={`"${item.file.name}" ni olib tashlash`}
                      className="absolute top-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-negative focus-visible:ring-2 focus-visible:ring-white sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                    >
                      <CloseIcon className="h-3.5 w-3.5" />
                    </button>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 pt-4 pb-1.5">
                      <p className="truncate text-[10px] font-medium text-white sm:text-[11px]">
                        {item.file.name}
                      </p>
                      <p className="tnum text-[9px] text-white/70 sm:text-[10px]">
                        {item.width}×{item.height} · {formatBytes(item.file.size)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <p className="text-center text-[11px] leading-relaxed text-muted sm:text-xs">
          Fayllar faqat brauzerda tekshiriladi va ko'rsatiladi — hozircha serverga yuborilmaydi.
        </p>
      </div>
    </main>
  );
}
