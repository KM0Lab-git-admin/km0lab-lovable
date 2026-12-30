import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import DemoVideoSheet from "@/components/DemoVideoSheet";
import type { Challenge } from "@/types/challenge";

const challenge: Challenge = {
  shops: [],
  shopsScanned: 0,
  shopsTarget: 3,
  shopsSubmitted: false,
  steps: [
    { id: "register", order: 1, points: 50, status: "done", locked: false },
    { id: "shops", order: 2, points: 300, status: "pending", locked: false },
    { id: "friend", order: 3, points: 50, status: "pending", locked: false },
    { id: "business", order: 4, points: 50, status: "pending", locked: false },
  ],
  doneCount: 1,
  total: 4,
  maxPoints: 450,
  earnedPoints: 50,
};

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let root: Root | null = null;
let host: HTMLDivElement | null = null;

const renderSheet = (isAuthed = false, onStart = vi.fn(), onClose = vi.fn()) => {
  if (!vi.isMockFunction(HTMLMediaElement.prototype.pause)) {
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  }
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root?.render(<DemoVideoSheet open lang="ca" container={null} challenge={challenge} isAuthed={isAuthed} onStart={onStart} onClose={onClose} />));
  return { onStart, onClose };
};

const testId = (id: string): HTMLElement => {
  const element = document.querySelector(`[data-testid="${id}"]`);
  if (!(element instanceof HTMLElement)) throw new Error(`Missing ${id}`);
  return element;
};

const button = (name: string): HTMLButtonElement | null => Array.from(document.querySelectorAll("button")).find(element =>
  element.getAttribute("aria-label") === name || element.textContent?.trim() === name,
) ?? null;

const click = (element: HTMLElement) => act(() => { element.dispatchEvent(new MouseEvent("click", { bubbles: true })); });
const mediaEvent = (element: HTMLVideoElement, name: string) => act(() => { element.dispatchEvent(new Event(name, { bubbles: true })); });

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
  vi.restoreAllMocks();
});

describe("DemoVideoSheet", () => {
  it("shows the real video, the shared four steps and guest actions", () => {
    const { onStart } = renderSheet();
    const video = testId("demo-video").querySelector("video");
    expect(video).toHaveAttribute("src", "https://km0lab-prod.vercel.app/demo/demo.mp4");
    expect(video).toHaveAttribute("preload", "metadata");
    expect(video).toHaveAttribute("playsinline");
    expect(video).not.toHaveAttribute("autoplay");
    expect(testId("demo-video-step-register")).toHaveTextContent("Compte creat");
    expect(testId("demo-video-step-shops")).toHaveTextContent("Escaneja 3 comerços de prova");
    expect(testId("demo-video-step-shops")).toHaveTextContent("+300");
    expect(testId("demo-video-step-friend")).toHaveTextContent("Convida un amic");
    expect(testId("demo-video-step-business")).toHaveTextContent("Convida un comerç");
    expect(button("Començar")).toBeNull();
    expect(button("Saltar")).toBeNull();
    const start = button("Comença la demo");
    if (!start) throw new Error("Missing guest start");
    click(start);
    expect(onStart).toHaveBeenCalledOnce();
  });

  it("uses one continue action for a registered visitor and keeps done marks", () => {
    const { onClose } = renderSheet(true);
    expect(testId("demo-video-step-register")).toHaveAttribute("data-status", "done");
    expect(button("Comença la demo")).toBeNull();
    expect(button("Ara no")).toBeNull();
    const continueButton = button("Continua la demo");
    if (!continueButton) throw new Error("Missing continue action");
    click(continueButton);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("plays, pauses, tracks real duration and resets on close", () => {
    let paused = true;
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
      paused = false;
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    });
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (this: HTMLMediaElement) {
      paused = true;
      this.dispatchEvent(new Event("pause"));
    });
    const { onClose } = renderSheet();
    const video = testId("demo-video").querySelector("video");
    if (!video) throw new Error("Missing demo video");
    Object.defineProperty(video, "paused", { configurable: true, get: () => paused });
    Object.defineProperty(video, "duration", { configurable: true, value: 25 });
    mediaEvent(video, "loadedmetadata");
    const playButton = button("Reproduir el vídeo");
    if (!playButton) throw new Error("Missing play action");
    click(playButton);
    expect(play).toHaveBeenCalledOnce();
    expect(button("Reproduir el vídeo")).toBeNull();
    video.currentTime = 12.5;
    mediaEvent(video, "timeupdate");
    expect(document.querySelector('[role="progressbar"]')).toHaveAttribute("aria-valuenow", "50");
    click(video);
    expect(pause).toHaveBeenCalled();
    expect(button("Reproduir el vídeo")).not.toBeNull();
    video.currentTime = 25;
    mediaEvent(video, "ended");
    expect(video.currentTime).toBe(0);
    const replay = button("Reproduir el vídeo");
    if (!replay) throw new Error("Missing replay action");
    click(replay);
    const close = button("Ara no");
    if (!close) throw new Error("Missing close action");
    click(close);
    expect(pause).toHaveBeenCalled();
    expect(video.currentTime).toBe(0);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("offers retry when the video fails and keeps the sheet available", () => {
    renderSheet();
    const video = testId("demo-video").querySelector("video");
    if (!video) throw new Error("Missing demo video");
    mediaEvent(video, "error");
    expect(document.querySelector('[role="alert"]')).toHaveTextContent("No s'ha pogut carregar el vídeo.");
    const retry = button("Reintentar");
    if (!retry) throw new Error("Missing retry action");
    click(retry);
    expect(testId("demo-video").querySelector("video")).not.toBeNull();
    expect(button("Comença la demo")).not.toBeNull();
  });
});
