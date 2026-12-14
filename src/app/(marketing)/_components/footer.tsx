import { Logo, NavigationLinks } from "./navigation";
import { Icon } from "./icons";

export function Footer() {
  return (
    <footer>
      <div className="wrap foot">
        <Logo />
        <nav aria-label="Rodapé">
          <NavigationLinks />
        </nav>
        <a href="#inicio" className="back">
          Voltar ao topo <Icon name="up" />
        </a>
      </div>
    </footer>
  );
}
