import { Canvas } from "@react-three/fiber";
import { useTranslation } from "react-i18next";
import { resolvedTheme } from "@/features/theme/ThemeSync";
import { useAppSelector } from "@/store/hooks";
import { MiniMap } from "./hud/MiniMap";
import {
  ControlsHelp,
  DaylightControl,
  DollhouseBar,
  ModelCredits,
  RoomTag,
  ViewSwitch,
} from "./hud/WalkHud";
import type { Player } from "./player";
import { Daylight } from "./scene/Daylight";
import { Dollhouse } from "./scene/Dollhouse";
import { FirstPerson } from "./scene/FirstPerson";
import { Furniture } from "./scene/Furniture";
import { Floors, Walls } from "./scene/Structure";
import { usePlayerView } from "./usePlayerView";
import type { WalkData } from "./useWalkData";
import { useWalkModeLogic } from "./useWalkModeLogic";

export function WalkMode() {
  const { t } = useTranslation();
  const w = useWalkModeLogic();
  useAppSelector((s) => s.ui.theme);
  const dark = resolvedTheme() === "dark";
  const firstPerson = w.view === "firstperson";
  const background = firstPerson ? "#E9EEF1" : dark ? "#1A1917" : "#EFECE6";
  return (
    <section
      aria-label={t("walk.label")}
      className="relative min-h-0 flex-1 overflow-hidden"
      style={{ background }}
    >
      <Canvas shadows dpr={[1, 2]} camera={{ fov: 70, near: 0.05, far: 200 }} className="touch-none">
        <color attach="background" args={[background]} />
        <Daylight data={w.data} hour={w.hour} />
        <Floors data={w.data} ceiling={firstPerson} onPick={firstPerson ? undefined : w.walkTo} />
        <Walls data={w.data} />
        <Furniture items={w.data.plan.items} />
        {firstPerson ? (
          <FirstPerson data={w.data} player={w.player} />
        ) : (
          <Dollhouse data={w.data} resetKey={w.resetKey} />
        )}
      </Canvas>
      {firstPerson ? (
        <FirstPersonHud data={w.data} player={w.player} hour={w.hour} onHour={w.setHour} />
      ) : (
        <DollhouseBar
          rooms={w.data.rooms.map((r) => ({ key: r.key, name: r.name }))}
          onRoom={w.walkToRoom}
          onReset={w.resetView}
        />
      )}
      <ViewSwitch view={w.view} onView={w.setView} onExit={w.exit} />
      <ModelCredits items={w.data.plan.items} />
      {w.data.plan.walls.length === 0 && <EmptyWalk />}
    </section>
  );
}

function FirstPersonHud({
  data,
  player,
  hour,
  onHour,
}: {
  readonly data: WalkData;
  readonly player: Player;
  readonly hour: number;
  readonly onHour: (h: number) => void;
}) {
  const { t } = useTranslation();
  const v = usePlayerView(player, data.rooms);
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -mt-[9px] -ml-[9px] size-[18px] rounded-full border-2 border-white/90 shadow-[0_0_0_1px_rgba(0,0,0,.15)]"
      />
      <RoomTag name={v.room?.name ?? t("walk.outside")} ceiling={data.roomHeight} />
      <ControlsHelp />
      <DaylightControl hour={hour} onChange={onHour} />
      <MiniMap data={data} x={v.x} z={v.z} yaw={v.yaw} />
    </>
  );
}

function EmptyWalk() {
  const { t } = useTranslation();
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="rounded-2xl bg-hud px-5 py-4 text-center text-sm text-ink2 shadow-card backdrop-blur-md">
        <b className="block text-ink">{t("walk.emptyTitle")}</b>
        {t("walk.emptyBody")}
      </div>
    </div>
  );
}
