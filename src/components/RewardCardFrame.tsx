import type { ReactNode } from "react";
import RewardArtwork from "@/components/RewardArtwork";
import PointsCoin from "@/components/PointsCoin";
import type { RewardKind } from "@/types/reward";

interface RewardCardFrameProps {
  title: string;
  description: string;
  kind: RewardKind;
  imageUrl?: string | null;
  points: number;
  badge?: ReactNode;
  children: ReactNode;
  artworkClassName?: string;
  imageClassName?: string;
}

const RewardCardFrame = ({ title, description, kind, imageUrl, points, badge, children, artworkClassName, imageClassName }: RewardCardFrameProps) => (
  <article className="overflow-hidden rounded-3xl bg-card text-km0-blue-800 shadow-[var(--shadow-bubble)]">
    <div className="relative">
      <RewardArtwork kind={kind} imageUrl={imageUrl} className={artworkClassName} imageClassName={imageClassName} />
      <div className="absolute right-3 top-3 max-w-[85%]">{badge}</div>
    </div>
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 font-brand text-base font-black leading-snug">{title}</h3>
        <PointsCoin points={points} className="shrink-0" />
      </div>
      {description && <p className="font-body text-xs leading-relaxed text-km0-blue-800/70">{description}</p>}
      {children}
    </div>
  </article>
);

export default RewardCardFrame;