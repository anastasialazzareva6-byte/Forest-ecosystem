export interface Position {
  x: number;
  y: number;
}

export class SpatialGrid<T extends { x: number; y: number }> {
  private cellSize: number;
  private cells: Map<string, T[]>;

  constructor(cellSize: number = 48) {
    this.cellSize = cellSize;
    this.cells = new Map<string, T[]>();
  }

  private key(x: number, y: number): string {
    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    return `${cx},${cy}`;
  }

  insert(item: T): void {
    const k = this.key(item.x, item.y);
    let arr = this.cells.get(k);
    if (!arr) {
      arr = [];
      this.cells.set(k, arr);
    }
    arr.push(item);
  }

  queryNear(pos: Position, radius: number): T[] {
    const result: T[] = [];
    const span = Math.ceil(radius / this.cellSize);
    const cx = Math.floor(pos.x / this.cellSize);
    const cy = Math.floor(pos.y / this.cellSize);

    for (let dx = -span; dx <= span; dx++) {
      for (let dy = -span; dy <= span; dy++) {
        const arr = this.cells.get(`${cx + dx},${cy + dy}`);
        if (arr) {
          for (let i = 0; i < arr.length; i++) {
            result.push(arr[i]);
          }
        }
      }
    }
    return result;
  }

  clear(): void {
    this.cells.clear();
  }
}