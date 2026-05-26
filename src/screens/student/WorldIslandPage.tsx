import { ArrowLeft, Play } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { MascotImage } from "../../components/MascotImage";
import { eduticAssets } from "../../utils/eduticAssets";

interface IslandLevel {
  id: number;
  name: string;
  /** Position on the island bg image as percentages. Tuned per island so hotspots sit on pedestals. */
  x: number;
  y: number;
}

interface IslandDef {
  slug: string;
  bg: string;
  title: string;
  subtitle: string;
  levels: IslandLevel[];
  /** Which mascot shows alongside the title. */
  mascotSrc: string;
  mascotHasWhiteBg: boolean;
}

const ISLANDS: Record<string, IslandDef> = {
  island1: {
    slug: "island1",
    bg: eduticAssets.island1,
    title: "Bosque de palabras",
    subtitle: "Encontrá las palabras escondidas entre los cerezos.",
    levels: [
      { id: 1, name: "Encuentro letras", x: 36, y: 47 },
      { id: 2, name: "Letra rápida", x: 56, y: 42 },
      { id: 3, name: "Tecla correcta", x: 70, y: 53 },
      { id: 4, name: "Encuentro palabras", x: 50, y: 58 },
      { id: 5, name: "Espacio mágico", x: 32, y: 60 },
      { id: 6, name: "Borro y corrijo", x: 38, y: 73 },
    ],
    mascotSrc: eduticAssets.mascotFemaleNatural,
    mascotHasWhiteBg: false,
  },
  island2: {
    slug: "island2",
    bg: eduticAssets.island2,
    title: "Biblioteca flotante",
    subtitle: "Recorré los pedestales y descubrí cada saber.",
    levels: [
      { id: 1, name: "Letras claras", x: 41, y: 47 },
      { id: 2, name: "Palabras nuevas", x: 56, y: 50 },
      { id: 3, name: "Frases", x: 50, y: 60 },
      { id: 4, name: "Pequeños textos", x: 65, y: 60 },
    ],
    mascotSrc: eduticAssets.mascotMaleProud,
    mascotHasWhiteBg: true,
  },
  island3: {
    slug: "island3",
    bg: eduticAssets.island3,
    title: "Laboratorio",
    subtitle: "Probá hipótesis y resolvé pequeñas misiones.",
    levels: [
      { id: 1, name: "Observar", x: 32, y: 47 },
      { id: 2, name: "Comparar", x: 52, y: 44 },
      { id: 3, name: "Clasificar", x: 70, y: 50 },
      { id: 4, name: "Predecir", x: 30, y: 64 },
      { id: 5, name: "Experimentar", x: 50, y: 64 },
      { id: 6, name: "Concluir", x: 68, y: 70 },
    ],
    mascotSrc: eduticAssets.mascotFemaleJump,
    mascotHasWhiteBg: false,
  },
  island4: {
    slug: "island4",
    bg: eduticAssets.island4,
    title: "Isla del código",
    subtitle: "Activá los cristales y dominá la lógica.",
    levels: [
      { id: 1, name: "Secuencia", x: 36, y: 49 },
      { id: 2, name: "Patrón", x: 56, y: 45 },
      { id: 3, name: "Condicional", x: 70, y: 56 },
      { id: 4, name: "Repetición", x: 32, y: 62 },
      { id: 5, name: "Función", x: 52, y: 62 },
      { id: 6, name: "Depurar", x: 64, y: 72 },
    ],
    mascotSrc: eduticAssets.mascotMaleJump,
    mascotHasWhiteBg: true,
  },
};

export function WorldIslandPage() {
  const navigate = useNavigate();
  const { islandSlug } = useParams<{ islandSlug: string }>();
  const island = islandSlug ? ISLANDS[islandSlug] : undefined;

  if (!island) {
    return (
      <main className="world-island-page">
        <p>Isla no encontrada.</p>
        <Button onClick={() => navigate("/worlds")}>Volver a mundos</Button>
      </main>
    );
  }

  return (
    <main className={`world-island-page world-island-${island.slug}`} aria-label={island.title}>
      <div className="world-island-stage">
        <img src={island.bg} alt={island.title} className="world-island-bg" />

        <header className="world-island-topbar">
          <Button variant="secondary" icon={<ArrowLeft size={18} />} onClick={() => navigate("/worlds")}>
            Volver a mundos
          </Button>
          <div className="world-island-title-block">
            <p className="kicker">Mundo</p>
            <h1>{island.title}</h1>
            <p className="subtitle">{island.subtitle}</p>
          </div>
          <div className="world-island-mascot">
            <MascotImage
              src={island.mascotSrc}
              alt="Mascota guía"
              size="11vw"
              animated
              hasWhiteBg={island.mascotHasWhiteBg}
            />
          </div>
        </header>

        {island.levels.map((lvl, idx) => (
          <button
            key={lvl.id}
            type="button"
            className={`island-level-hotspot ${idx === 0 ? "is-current" : idx === 1 ? "" : "is-locked"}`}
            style={{ left: `${lvl.x}%`, top: `${lvl.y}%` }}
            onClick={() => navigate(`/student/activity/letter-a1`)}
            aria-label={`Nivel ${lvl.id} – ${lvl.name}`}
          >
            <span className="hotspot-num">{lvl.id}</span>
            <span className="hotspot-name">{lvl.name}</span>
            {idx === 0 && (
              <span className="hotspot-play" aria-hidden="true"><Play size={12} fill="currentColor" /></span>
            )}
          </button>
        ))}
      </div>
    </main>
  );
}
