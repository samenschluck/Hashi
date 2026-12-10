import type { Board } from '../../core/types.ts';

/**
 * Abstand jeder Insel von der Startinsel, gemessen in Bruecken entlang des
 * gesetzten Netzes, auf 0 bis 1 normiert.
 *
 * Breitensuche statt Luftlinie: Eine Welle soll den Bruecken folgen, die der
 * Spieler gebaut hat. Zwei Inseln, die nebeneinander liegen aber nur ueber
 * einen Umweg verbunden sind, leuchten deshalb zu verschiedenen Zeiten auf.
 * Nicht erreichte Inseln (kann es bei einem geloesten Brett nicht geben, die
 * Funktion ist aber auch davor aufrufbar) bekommen 1.
 */
export function networkDelays(
  board: Board,
  counts: ArrayLike<number>,
  start: number,
): Float32Array {
  const islandCount = board.islands.length;
  const delays = new Float32Array(islandCount).fill(1);
  if (islandCount === 0 || start < 0 || start >= islandCount) {
    return delays;
  }

  const neighbours: number[][] = Array.from({ length: islandCount }, () => []);
  for (const edge of board.edges) {
    if ((counts[edge.id] ?? 0) > 0) {
      neighbours[edge.a]!.push(edge.b);
      neighbours[edge.b]!.push(edge.a);
    }
  }

  const distance = new Int32Array(islandCount).fill(-1);
  distance[start] = 0;
  const queue = [start];
  let maximum = 0;
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head]!;
    for (const next of neighbours[current]!) {
      if (distance[next] === -1) {
        distance[next] = distance[current]! + 1;
        maximum = Math.max(maximum, distance[next]);
        queue.push(next);
      }
    }
  }

  for (let index = 0; index < islandCount; index++) {
    const value = distance[index]!;
    delays[index] = value < 0 ? 1 : maximum === 0 ? 0 : value / maximum;
  }
  return delays;
}
