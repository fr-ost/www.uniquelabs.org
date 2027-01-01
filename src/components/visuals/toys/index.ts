import { build, type BuildToy } from "./build";
import { MIDDLE, W } from "./geometry";
import { grow, type GrowToy } from "./grow";
import { launch, type LaunchToy } from "./launch";
import { mount, type Stage, type Toy } from "./stage";

type Playing<T extends Toy> = { tile: HTMLElement; toy: T; stage: Stage };

/**
 * Brings the drawings of a group to life. Side by side they are one chain
 * reaction: the last brick lands in Build, the shock launches the ball, the
 * ball flies over to Grow and sets off the next ring. Below each other (on
 * phones and on /services) every drawing plays for itself.
 */
export function bringToLife(tiles: HTMLElement[]): () => void {
  const tile = (kind: string) => tiles.find((one) => one.dataset.toy === kind);
  const onStage = <T extends Toy>(where: HTMLElement | undefined, make: (where: HTMLElement) => T): Playing<T> | null => {
    if (!where) return null;
    const toy = make(where);
    const stage = mount(where, toy);
    return stage && { tile: where, toy, stage };
  };
  /** Whether two drawings stand next to each other. */
  const beside = (a?: HTMLElement, b?: HTMLElement) => !!a && !!b && Math.abs(a.getBoundingClientRect().top - b.getBoundingClientRect().top) < 8;

  const growing: Playing<GrowToy> | null = onStage(tile("grow"), grow);
  const launching: Playing<LaunchToy> | null = onStage(tile("launch"), (where) =>
    launch(
      where,
      () => {
        const target = growing?.tile;
        if (!beside(where, target)) return null;
        const distance = target!.getBoundingClientRect().left - where.getBoundingClientRect().left;
        return { x: MIDDLE.x + (distance / where.clientWidth) * W, y: MIDDLE.y };
      },
      () => {
        growing?.toy.play(620);
        growing?.stage.wake();
      },
    ),
  );
  const building: Playing<BuildToy> | null = onStage(tile("build"), () =>
    build(() => {
      if (!beside(tile("build"), launching?.tile)) return;
      launching?.toy.play();
      launching?.stage.wake();
    }),
  );

  // The wall is taken down while nobody can see it, and built up in front of the visitor.
  const below = building && building.tile.getBoundingClientRect().top > window.innerHeight;
  if (below) building.toy.clear();
  let built = !below;

  const arrive = (where: Element) => {
    if (where === building?.tile) {
      if (built) building.toy.lay();
      else building.toy.rain();
      built = true;
      building.stage.wake();
    } else if (where === launching?.tile && !beside(building?.tile, where as HTMLElement)) {
      launching.toy.play();
      launching.stage.wake();
    } else if (where === growing?.tile && !beside(launching?.tile, where as HTMLElement)) {
      growing.toy.play();
      growing.stage.wake();
    }
  };
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) arrive(entry.target);
    },
    { threshold: 0.5 },
  );
  tiles.forEach((one) => seen.observe(one));

  return () => {
    seen.disconnect();
    for (const one of [growing, launching, building]) one?.stage.stop();
    launching?.toy.remove();
  };
}
