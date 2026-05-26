import { useNavigate } from "react-router-dom";
import { FloatingWorldIsland } from "../../components/FloatingWorldIsland";
import { MascotImage } from "../../components/MascotImage";
import { useStore } from "../../context/StoreContext";
import { eduticAssets } from "../../utils/eduticAssets";

interface WorldDef {
  slug: string;          // route segment: /worlds/<slug>
  src: string;           // transparent island PNG
  detailKey: string;     // key into eduticAssets for the detail bg
  title: string;
  kicker: string;
  x: number;             // % position on stage
  y: number;             // % position on stage
  size: string;
  phase: number;         // float animation offset
}

const WORLDS: WorldDef[] = [
  {
    slug: "island1",
    src: eduticAssets.worldsIsland3, // pink cherry tree thumbnail → matches island1.png
    detailKey: "island1",
    title: "Bosque de palabras",
    kicker: "Lectura y vocabulario",
    x: 22, y: 28, size: "22vw", phase: 0,
  },
  {
    slug: "island2",
    src: eduticAssets.worldsIsland4, // library/globe thumbnail → matches island2.png
    detailKey: "island2",
    title: "Biblioteca flotante",
    kicker: "Textos y comprensión",
    x: 62, y: 22, size: "22vw", phase: 1.2,
  },
  {
    slug: "island3",
    src: eduticAssets.worldsIsland2, // lab thumbnail → matches island3.png
    detailKey: "island3",
    title: "Laboratorio",
    kicker: "Pensamiento crítico",
    x: 22, y: 65, size: "22vw", phase: 2.1,
  },
  {
    slug: "island4",
    src: eduticAssets.worldsIsland1, // crystal/code thumbnail → matches island4.png
    detailKey: "island4",
    title: "Isla del código",
    kicker: "Lógica y tecnología",
    x: 62, y: 64, size: "22vw", phase: 0.6,
  },
];

export function HomeWorldsPage() {
  const navigate = useNavigate();
  const { activeStudent } = useStore();

  return (
    <main className="home-worlds-page" aria-label="Selección de mundos">
      <div className="home-worlds-stage">
        <div className="home-worlds-bg" aria-hidden="true" />

        {WORLDS.map((world) => (
          <FloatingWorldIsland
            key={world.slug}
            src={world.src}
            alt={world.title}
            label={world.title}
            destination={`/worlds/${world.slug}`}
            x={world.x}
            y={world.y}
            size={world.size}
            phase={world.phase}
            onClick={() => navigate(`/worlds/${world.slug}`)}
          />
        ))}

        <div className="home-worlds-mascot home-worlds-mascot-left" aria-hidden="true">
          <MascotImage
            src={eduticAssets.mascotFemaleLaptop}
            alt="Mascota femenina con notebook"
            size="14vw"
            animated
            hasWhiteBg={false}
          />
        </div>
        <div className="home-worlds-mascot home-worlds-mascot-right" aria-hidden="true">
          <MascotImage
            src={eduticAssets.mascotMaleLaptop}
            alt="Mascota masculina con notebook"
            size="14vw"
            animated
          />
        </div>

        <header className="home-worlds-greeting" aria-live="polite">
          <p className="kicker">¡Bienvenido!</p>
          <h1>Elegí tu mundo, {activeStudent?.name.split(" ")[0] ?? "explorador"}.</h1>
          <p className="hint">Tocá una isla flotante para entrar en su aventura.</p>
        </header>
      </div>
    </main>
  );
}
