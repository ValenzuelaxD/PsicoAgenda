import { useEffect } from "react";
import type { CSSProperties } from "react";
import "../styles/landing.css";

export default function LandingPage() {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>(".landing-reveal"));

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing-root">
      <div className="landing-bg" aria-hidden="true">
        <div className="landing-orb landing-orb--one" />
        <div className="landing-orb landing-orb--two" />
        <div className="landing-orb landing-orb--three" />
      </div>

      <header className="landing-nav landing-reveal" style={{ "--delay": "0.05s" } as CSSProperties}>
        <div className="landing-brand">
          <div className="landing-brand-row">
            <img className="landing-logo-mark" src="/favicon.png" alt="Logo de PsicoAgenda" />
            <span className="landing-logo">PsicoAgenda</span>
          </div>
          <span className="landing-tagline">Gestión clínica con calidez y orden</span>
        </div>
        <nav className="landing-nav-actions">
          <a className="landing-link" href="#funcionalidades">
            Funcionalidades
          </a>
          <a className="landing-link" href="#para-quien">
            Para quién
          </a>
          <a className="landing-link" href="#faq">
            FAQ
          </a>
          <a className="landing-link landing-link--ghost" href="/app">
            Entrar
          </a>
        </nav>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-hero-text">
            <div className="landing-hero-logo landing-reveal" style={{ "--delay": "0.08s" } as CSSProperties}>
              <img src="/favicon.png" alt="Logo de PsicoAgenda" />
              <span>PsicoAgenda</span>
            </div>
            <p className="landing-eyebrow landing-reveal" style={{ "--delay": "0.12s" } as CSSProperties}>
              PsicoAgenda para psicólogos y clínicas
            </p>
            <h1 className="landing-title landing-reveal" style={{ "--delay": "0.18s" } as CSSProperties}>
              Agenda clínica inteligente, diseñada para tu forma de trabajar
            </h1>
            <p className="landing-subtitle landing-reveal" style={{ "--delay": "0.24s" } as CSSProperties}>
              Organiza citas presenciales y virtuales, automatiza recordatorios y mantén el historial clínico al día,
              sin perder el toque humano.
            </p>
            <div className="landing-cta-row landing-reveal" style={{ "--delay": "0.3s" } as CSSProperties}>
              <a className="landing-button" href="/app">
                Entrar a la plataforma
              </a>
              <a className="landing-button landing-button--ghost" href="#funcionalidades">
                Ver funcionalidades
              </a>
            </div>
            <p className="landing-microcopy landing-reveal" style={{ "--delay": "0.36s" } as CSSProperties}>
              Acceso inmediato para psicólogos, pacientes y administración.
            </p>
          </div>
          <div className="landing-benefits landing-reveal" style={{ "--delay": "0.22s" } as CSSProperties}>
            <div className="landing-benefits-header">
              <span className="landing-pill">Beneficios clave</span>
              <span>Lo esencial en un solo lugar</span>
            </div>
            <div className="landing-benefits-body">
              <article className="landing-benefit">
                <h3>Agenda sin fricción</h3>
                <p>Programación clara, reprogramaciones simples y control total del día.</p>
              </article>
              <article className="landing-benefit landing-benefit--accent">
                <h3>Sesiones virtuales con Zoom</h3>
                <p>Genera enlaces de reunión automáticamente al agendar citas en línea.</p>
              </article>
              <article className="landing-benefit">
                <h3>Historial clínico seguro</h3>
                <p>Acceso rápido a notas, sesiones y seguimiento confidencial del paciente.</p>
              </article>
            </div>
            <div className="landing-benefits-footer">
              <span>Atención ordenada</span>
              <span>Más tiempo para escuchar</span>
            </div>
          </div>
        </section>

        <section className="landing-section landing-problem landing-reveal" style={{ "--delay": "0.08s" } as CSSProperties}>
          <div>
            <h2 className="landing-section-title">Menos tareas manuales. Más tiempo para tus pacientes.</h2>
            <p className="landing-section-text">
              PsicoAgenda te ayuda a mantener el control de tu agenda y del historial clínico sin dispersarte entre
              mensajes, hojas de cálculo y recordatorios manuales.
            </p>
          </div>
          <ul className="landing-list">
            <li>Confirmaciones organizadas, sin mensajes perdidos.</li>
            <li>Historial clínico estructurado y listo para cada sesión.</li>
            <li>Disponibilidad clara para tomar mejores decisiones.</li>
          </ul>
        </section>

        <section id="funcionalidades" className="landing-section">
          <div className="landing-section-header landing-reveal" style={{ "--delay": "0.08s" } as CSSProperties}>
            <h2 className="landing-section-title">Todo lo que necesitas para tu práctica</h2>
            <p className="landing-section-text">Funcionalidades pensadas para el ritmo real de una consulta psicológica.</p>
          </div>
          <div className="landing-grid">
            {[
              {
                title: "Agenda y programación",
                text: "Citas ordenadas, reprogramaciones fáciles y disponibilidad clara.",
              },
              {
                title: "Notificaciones automáticas",
                text: "Recordatorios que reducen ausencias y mejoran la puntualidad.",
              },
              {
                title: "Historial clínico",
                text: "Registro seguro y estructurado por paciente.",
              },
              {
                title: "Reportes y seguimiento",
                text: "Indicadores claros para decidir mejor y crecer.",
              },
              {
                title: "Integraciones virtuales",
                text: "Sesiones en línea con flujo sencillo y centralizado.",
              },
              {
                title: "Experiencia confiable",
                text: "Una interfaz clara que se siente familiar desde el primer día.",
              },
            ].map((item, index) => (
              <article
                className="landing-card landing-reveal"
                style={{ "--delay": `${0.08 + index * 0.05}s` } as CSSProperties}
                key={item.title}
              >
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="para-quien" className="landing-section landing-split">
          <div className="landing-section-header landing-reveal" style={{ "--delay": "0.08s" } as CSSProperties}>
            <h2 className="landing-section-title">Diseñado para tu forma de trabajar</h2>
            <p className="landing-section-text">
              Ya seas independiente, parte de una clínica o responsable de administración, PsicoAgenda se adapta a tu
              flujo.
            </p>
          </div>
          <div className="landing-split-grid">
            {[
              {
                title: "Psicólogos independientes",
                text: "Organiza pacientes, registra avances y reduce tareas administrativas.",
              },
              {
                title: "Clínicas",
                text: "Coordina profesionales, visibilidad compartida y seguimiento consistente.",
              },
              {
                title: "Administración",
                text: "Reportes claros, control de agendas y flujo ordenado de pacientes.",
              },
            ].map((item, index) => (
              <article
                className="landing-panel landing-reveal"
                style={{ "--delay": `${0.1 + index * 0.07}s` } as CSSProperties}
                key={item.title}
              >
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="seguridad" className="landing-section landing-trust">
          <div className="landing-section-header landing-reveal" style={{ "--delay": "0.08s" } as CSSProperties}>
            <h2 className="landing-section-title">Seguridad y confianza en cada sesión</h2>
            <p className="landing-section-text">
              La información clínica se mantiene protegida con procesos claros y un entorno pensado para la confianza.
            </p>
          </div>
          <div className="landing-trust-grid">
            <div className="landing-metrics landing-reveal" style={{ "--delay": "0.14s" } as CSSProperties}>
              <div>
                <h3>Transparencia en el manejo de datos</h3>
                <p>Protocolos definidos y comunicación clara para pacientes y profesionales.</p>
              </div>
              <div>
                <h3>Acceso seguro</h3>
                <p>Protección de sesiones y control de permisos por rol.</p>
              </div>
              <div>
                <h3>Respaldo continuo</h3>
                <p>Tu información se mantiene disponible y organizada cuando la necesitas.</p>
              </div>
            </div>
            <div className="landing-trust-card landing-reveal" style={{ "--delay": "0.22s" } as CSSProperties}>
              <p className="landing-quote">
                &ldquo;Ahora tengo agenda e historial en un solo lugar. El seguimiento de mis pacientes es mucho más claro.&rdquo;
              </p>
              <p className="landing-quote-author">Psicóloga clínica</p>
              <div className="landing-trust-badges">
                <span>Privacidad</span>
                <span>Calidez</span>
                <span>Orden</span>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-section landing-cta">
          <div className="landing-cta-inner landing-reveal" style={{ "--delay": "0.08s" } as CSSProperties}>
            <div>
              <h2>¿Listo para mejorar tu gestión diaria?</h2>
              <p>Explora la plataforma o contáctanos para resolver tus dudas sobre PsicoAgenda.</p>
            </div>
            <div className="landing-cta-actions">
              <a className="landing-button" href="/app">
                Entrar a la plataforma
              </a>
              <a
                className="landing-button landing-button--ghost"
                href="mailto:info@psicoagenda.online?subject=Consulta%20PsicoAgenda"
              >
                Escribir a soporte
              </a>
            </div>
          </div>
        </section>

        <section id="faq" className="landing-section landing-faq">
          <div className="landing-section-header landing-reveal" style={{ "--delay": "0.08s" } as CSSProperties}>
            <h2 className="landing-section-title">Preguntas frecuentes</h2>
            <p className="landing-section-text">Lo esencial antes de empezar.</p>
          </div>
          <div className="landing-faq-grid">
            {[
              {
                q: "¿Qué necesito para empezar?",
                a: "Solo acceso a internet y tus datos básicos para comenzar a organizar tu agenda y pacientes.",
              },
              {
                q: "¿Puedo migrar mis pacientes?",
                a: "Aún no contamos con migración automática. Por ahora el alta es manual y te ayudamos a organizar los datos clave.",
              },
              {
                q: "¿Funciona en móvil?",
                a: "Sí, está optimizado para escritorio, tablet y móvil.",
              },
              {
                q: "¿Hay soporte?",
                a: "Nuestro equipo responde por correo en menos de 24 horas hábiles.",
              },
            ].map((item, index) => (
              <article
                className="landing-faq-item landing-reveal"
                style={{ "--delay": `${0.1 + index * 0.06}s` } as CSSProperties}
                key={item.q}
              >
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-section landing-logo-showcase">
          <div className="landing-logo-wrap landing-reveal" style={{ "--delay": "0.08s" } as CSSProperties}>
            <img src="/favicon.png" alt="PsicoAgenda" />
            <p>Gestión clínica con calidez y orden.</p>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div>
          <strong>PsicoAgenda</strong>
          <p>Agenda clínica inteligente para psicólogos.</p>
          <p>© 2026 PsicoAgenda. Todos los derechos reservados.</p>
        </div>
        <div className="landing-footer-links">
          <a href="mailto:info@psicoagenda.online">info@psicoagenda.online</a>
          <a href="/app">Entrar a la plataforma</a>
        </div>
      </footer>
    </div>
  );
}
