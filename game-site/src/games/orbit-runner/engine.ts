export type Lane = 0 | 1 | 2;
export interface Row { distance: number; blocked: Lane[] }
export interface Run {
  distance: number;
  lane: Lane;
  rows: Row[];
  crashed: boolean;
}

const lanes: Lane[] = [0, 1, 2];

export function createRun(): Run {
  return { distance: 0, lane: 1, rows: [{ distance: 72, blocked: [1] }], crashed: false };
}

export function changeLane(run: Run, direction: -1 | 1): Lane {
  return Math.max(0, Math.min(2, run.lane + direction)) as Lane;
}

export function advance(run: Run, seconds: number, random = Math.random): void {
  if (run.crashed || !Number.isFinite(seconds) || seconds <= 0) return;
  const speed = 22 + Math.min(24, run.distance / 45);
  const next = run.distance + speed * Math.min(seconds, 0.05);
  const collision = run.rows.find(row => row.distance > run.distance && row.distance <= next && row.blocked.includes(run.lane));
  run.distance = collision?.distance ?? next;
  if (collision) {
    run.crashed = true;
    return;
  }
  run.rows = run.rows.filter(row => row.distance > run.distance - 8);
  const previous = run.rows[run.rows.length - 1];
  if (previous.distance - run.distance < 130) {
    const first = Math.floor(random() * 3) as Lane;
    const blocked = [first];
    if (previous.distance > 210 && random() < 0.48) {
      blocked.push(lanes.find(lane => lane !== first && !previous.blocked.includes(lane)) ?? lanes[(first + 1) % 3]);
    }
    run.rows.push({ distance: previous.distance + 47, blocked });
  }
}
