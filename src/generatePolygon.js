// Generates a random irregular polygon for mosaic tiles
export function generatePolygon(size = 40, jaggedness = 0.3) {
  const points = [];
  const numPoints = 6 + Math.floor(Math.random() * 4); // 6–9 sided polygon

  for (let i = 0; i < numPoints; i++) {
    const angle = (i / numPoints) * Math.PI * 2;
    const radius = size * (0.7 + Math.random() * jaggedness); // irregular radius

    const x = radius * Math.cos(angle);
    const y = radius * Math.sin(angle);

    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return points.join(" ");
}
