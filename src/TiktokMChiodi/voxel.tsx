import { staticFile } from "remotion";

/** Blocos voxel em CSS 3D (preserve-3d). Unidade = px. Eixo y para cima. */
export type Tex =
  | "grass" | "dirt" | "stone" | "wood" | "chest" | "boom" | "redstone"
  | "neon" | "gold" | "magic" | "obsidian";

const faces = (t: Tex): { top: string; side: string; bottom: string } => {
  if (t === "grass") return { top: "grass_top", side: "grass_side", bottom: "dirt" };
  return { top: t, side: t, bottom: t };
};

const texUrl = (name: string) => `url(${staticFile(`tiktok-mchiodi/tex/${name}.png`)})`;

const face = (name: string, transform: string, size: number, shade: number, glow?: string): React.CSSProperties => ({
  position: "absolute",
  width: size,
  height: size,
  left: -size / 2,
  top: -size / 2,
  backgroundImage: `linear-gradient(rgba(0,0,0,${shade}), rgba(0,0,0,${shade})), ${texUrl(name)}`,
  backgroundSize: "100% 100%",
  imageRendering: "pixelated",
  transform,
  backfaceVisibility: "hidden",
  boxShadow: glow ? `0 0 ${size * 0.5}px ${glow}` : undefined,
  outline: "1px solid rgba(0,0,0,0.25)",
  outlineOffset: -1,
});

export const Cube: React.FC<{
  x?: number; y?: number; z?: number; size?: number; tex: Tex;
  scale?: number; rotY?: number; glow?: string; lidOpen?: number;
}> = ({ x = 0, y = 0, z = 0, size = 100, tex, scale = 1, rotY = 0, glow, lidOpen }) => {
  const f = faces(tex);
  const h = size / 2;
  return (
    <div
      style={{
        position: "absolute",
        transformStyle: "preserve-3d",
        transform: `translate3d(${x}px, ${-y}px, ${z}px) rotateY(${rotY}deg) scale(${scale})`,
      }}
    >
      <div style={face(f.side, `translateZ(${h}px)`, size, 0.05, glow)} />
      <div style={face(f.side, `rotateY(180deg) translateZ(${h}px)`, size, 0.35)} />
      <div style={face(f.side, `rotateY(90deg) translateZ(${h}px)`, size, 0.22)} />
      <div style={face(f.side, `rotateY(-90deg) translateZ(${h}px)`, size, 0.22)} />
      {lidOpen === undefined ? (
        <div style={face(f.top, `rotateX(90deg) translateZ(${h}px)`, size, 0)} />
      ) : (
        // tampa do baú: articulada na aresta de trás
        <div
          style={{
            position: "absolute",
            transformStyle: "preserve-3d",
            transform: `translate3d(0, ${-h}px, ${-h}px) rotateX(${lidOpen * 75}deg) translate3d(0, ${h}px, ${h}px)`,
          }}
        >
          <div style={face(f.top, `rotateX(90deg) translateZ(${h}px)`, size, 0)} />
        </div>
      )}
      <div style={face(f.bottom, `rotateX(-90deg) translateZ(${h}px)`, size, 0.45)} />
    </div>
  );
};

/** Palco 3D com câmera isométrica orbitável. Filhos em coordenadas do mundo (centro = origem). */
export const World: React.FC<{
  children: React.ReactNode;
  rotX?: number; rotY?: number; zoom?: number; x?: number; y?: number; perspective?: number;
  style?: React.CSSProperties;
}> = ({ children, rotX = -28, rotY = 40, zoom = 1, x = 540, y = 620, perspective = 2200, style }) => (
  <div style={{ position: "absolute", inset: 0, perspective, perspectiveOrigin: `${x}px ${y - 200}px`, ...style }}>
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transformStyle: "preserve-3d",
        transform: `scale(${zoom}) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
      }}
    >
      {children}
    </div>
  </div>
);

/** Ilha flutuante 5x5 (grama em cima, terra/pedra embaixo). */
export const Island: React.FC<{ s?: number; topTex?: Tex; pop?: (i: number) => number }> = ({
  s = 90,
  topTex = "grass",
  pop = () => 1,
}) => {
  const cells: React.ReactNode[] = [];
  let i = 0;
  for (let gx = -2; gx <= 2; gx++) {
    for (let gz = -2; gz <= 2; gz++) {
      const k = pop(i++);
      if (k <= 0.01) continue;
      cells.push(<Cube key={`t${gx}${gz}`} x={gx * s} y={0} z={gz * s} size={s} tex={topTex} scale={k} />);
      if (Math.abs(gx) + Math.abs(gz) <= 3) {
        cells.push(<Cube key={`d${gx}${gz}`} x={gx * s} y={-s} z={gz * s} size={s} tex="dirt" scale={k} />);
      }
      if (Math.abs(gx) + Math.abs(gz) <= 1) {
        cells.push(<Cube key={`s${gx}${gz}`} x={gx * s} y={-2 * s} z={gz * s} size={s} tex="stone" scale={k} />);
      }
    }
  }
  return <>{cells}</>;
};
