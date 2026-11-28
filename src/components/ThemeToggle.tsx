import { useState } from 'react';
import { Moon, Sun, SunMoon } from 'lucide-react';

type Choice = 'auto' | 'light' | 'dark';

const stored = (): Choice => {
  try { const t = localStorage.getItem('theme'); return t === 'light' || t === 'dark' ? t : 'auto'; } catch { return 'auto'; }
};

// Quien aplica el tema (y sigue al aparato en Automático) es el script de index.html.
// Un <select> invisible sobre el ícono: en el celular abre el menú propio del teléfono.
const ThemeToggle = () => {
  const [choice, setChoice] = useState<Choice>(stored);

  const pick = (next: Choice) => {
    setChoice(next);
    try { localStorage.setItem('theme', next); } catch { /* sin almacenamiento: queda en automático */ }
    (window as Window & { applyTheme?: () => void }).applyTheme?.();
  };

  const Icon = choice === 'light' ? Sun : choice === 'dark' ? Moon : SunMoon;
  return (
    <span className="btn-theme" title="Tema">
      <Icon size={20} aria-hidden="true" />
      <select aria-label="Tema" value={choice} onChange={e => pick(e.target.value as Choice)}>
        <option value="auto">Automático</option>
        <option value="light">Claro</option>
        <option value="dark">Oscuro</option>
      </select>
    </span>
  );
};

export default ThemeToggle;
