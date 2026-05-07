import { GraduationCap, School } from "lucide-react";
import { Button } from "../components/Button";

interface HomeScreenProps {
  onStudent: () => void;
  onTeacher: () => void;
}

export function HomeScreen({ onStudent, onTeacher }: HomeScreenProps) {
  return (
    <main className="home-screen">
      <section className="home-hero">
        <div className="home-copy">
          <span className="brand-mark hero-mark">E</span>
          <h1>EDUTIC</h1>
          <p>
            Una plataforma educativa formal y gamificada para que chicos de Primaria aprendan a
            escribir, corregir y usar el teclado con confianza.
          </p>
          <div className="home-actions">
            <Button icon={<GraduationCap size={22} />} onClick={onStudent}>
              Entrar como estudiante
            </Button>
            <Button icon={<School size={22} />} variant="secondary" onClick={onTeacher}>
              Entrar como docente
            </Button>
          </div>
        </div>
        <div className="hero-activity" aria-hidden="true">
          <div className="floating-letter">A</div>
          <div className="floating-card">
            <strong>Encuentro letras</strong>
            <span>Presiona la tecla correcta</span>
          </div>
          <div className="mini-key-row">
            <span>a</span>
            <span>s</span>
            <span>m</span>
            <span>l</span>
          </div>
        </div>
      </section>
    </main>
  );
}
