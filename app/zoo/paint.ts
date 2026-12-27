export type Brush = CanvasRenderingContext2D;
type Color = string | CanvasGradient;

export function oval(c: Brush, x: number, y: number, rx: number, ry: number, fill: Color, angle = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI);
  c.fill();
}

export function path(c: Brush, d: string, fill: Color) {
  c.fillStyle = fill;
  c.fill(new Path2D(d));
}

export function stroke(c: Brush, d: string, color: string, width: number) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.stroke(new Path2D(d));
}

export function gradient(c: Brush, top: number, bottom: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, top, 0, bottom);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

export function place(c: Brush, x: number, y: number, scale: number, draw: () => void, rotation = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  c.scale(scale, scale);
  draw();
  c.restore();
}

export function bloom(c: Brush, x: number, y: number, r: number, color: string) {
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    oval(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * .94, r * .69, color, a);
  }
  oval(c, x, y, r * .78, r * .78, "#ee922f");
  oval(c, x - r * .12, y - r * .13, r * .61, r * .59, "#ffe578");
}

export function lily(c: Brush, x: number, y: number, r: number, light = true) {
  place(c, x, y, r / 48, () => {
    oval(c, 1, 4, 49, 14, "#106c7759");
    path(c, "M0 0L31 -11C-4 -24 -57 -11 -47 5C-37 21 35 20 46 5Q51 -2 40 -6Z", light ? "#52b55f" : "#176e6d");
    path(c, "M0 0L31 -11C0 -19 -42 -13 -47 0Q-25 -8 0 0Z", light ? "#a9dd69" : "#459986");
    stroke(c, "M0 0L-26 6M0 0L10 10", light ? "#94d063" : "#4f9987", 2);
  });
}
