import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Lock,
  Menu,
  ShieldCheck,
  TrendingUp,
  Users,
  Video,
  X,
} from "lucide-react";
import "../styles/landing.css";

type PreviewTab = "agenda" | "zoom" | "historial";

export default function LandingPage() {
  const [previewTab, setPreviewTab] = useState<PreviewTab>("agenda");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  const features = [
    {
      icon: CalendarDays,
      title: "Agenda y programación",
      text: "Citas ordenadas, reprogramaciones simples y disponibilidad clara por horario.",
    },
    {
      icon: Video,
      title: "Sesiones virtuales con Zoom",
      text: "Generación automática de enlaces de videollamada al confirmar citas en línea.",
    },
    {
      icon: FileText,
      title: "Historial clínico confidencial",
      text: "Bitácora estructurada por paciente con diagnóstico, tratamiento y notas privadas.",
    },
    {
      icon: Bell,
      title: "Notificaciones oportunas",
      text: "Avisos en tiempo real para confirmaciones, reagendamientos y recordatorios.",
    },
    {
      icon: TrendingUp,
      title: "Reportes y seguimiento",
      text: "Indicadores de asistencia, horas de terapia y exportación en PDF o Excel.",
    },
    {
      icon: ShieldCheck,
      title: "Control por roles",
      text: "Espacios dedicados para psicólogos, pacientes y administración de clínica.",
    },
  ];

  return (
    <div className="landing-root">
      <header className="landing-nav">
        <div className="landing-nav-row">
          <a className="landing-brand" href="#">
            <img className="landing-logo-mark" src="/favicon.png" alt="Logo de PsicoAgenda" />
            <div className="landing-brand-text">
              <span className="landing-logo">PsicoAgenda</span>
              <span className="landing-tagline">Gestión clínica con calidez y orden</span>
            </div>
          </a>
          <div className="landing-nav-mobile-right">
            <a className="landing-nav-cta" href="/app">
              Entrar
              <ArrowRight size={15} />
            </a>
            <button
              type="button"
              className="landing-menu-toggle"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        <nav
          className={`landing-nav-actions ${mobileMenuOpen ? "is-open" : ""}`}
          aria-label="Navegación principal"
        >
          <a className="landing-link" href="#funcionalidades" onClick={() => setMobileMenuOpen(false)}>
            Funcionalidades
          </a>
          <a className="landing-link" href="#para-quien" onClick={() => setMobileMenuOpen(false)}>
            Para quién
          </a>
          <a className="landing-link" href="#seguridad" onClick={() => setMobileMenuOpen(false)}>
            Seguridad
          </a>
          <a className="landing-link" href="#faq" onClick={() => setMobileMenuOpen(false)}>
            FAQ
          </a>
          <a className="landing-nav-cta landing-nav-cta--desktop" href="/app">
            Entrar
            <ArrowRight size={15} />
          </a>
        </nav>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-hero-text">
            <h1 className="landing-title landing-reveal" style={{ "--delay": "0.04s" } as CSSProperties}>
              Agenda clínica inteligente, diseñada para tu forma de trabajar
            </h1>
            <p className="landing-subtitle landing-reveal" style={{ "--delay": "0.1s" } as CSSProperties}>
              Organiza citas presenciales y en línea, gestiona expedientes confidenciales y da seguimiento continuo a
              cada paciente desde un solo espacio pensado para la práctica psicológica.
            </p>
            <div className="landing-cta-row landing-reveal" style={{ "--delay": "0.16s" } as CSSProperties}>
              <a className="landing-button" href="/app">
                Entrar a la plataforma
                <ArrowRight size={16} />
              </a>
              <a className="landing-button landing-button--ghost" href="#funcionalidades">
                Ver funcionalidades
              </a>
            </div>
            <div className="landing-trust-strip landing-reveal" style={{ "--delay": "0.22s" } as CSSProperties}>
              <span>
                <CheckCircle2 size={15} />
                Presencial y Zoom integrado
              </span>
              <span>
                <Lock size={15} />
                Expedientes por rol
              </span>
              <span>
                <Clock size={15} />
                Disponibilidad en tiempo real
              </span>
            </div>
          </div>

          <div className="landing-preview-shell landing-reveal" style={{ "--delay": "0.12s" } as CSSProperties}>
            <div className="landing-preview-topbar">
              <span className="landing-preview-label">Panel de consulta</span>
              <div className="landing-preview-tabs" role="tablist" aria-label="Vista previa de PsicoAgenda">
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewTab === "agenda"}
                  className={previewTab === "agenda" ? "is-active" : ""}
                  onClick={() => setPreviewTab("agenda")}
                >
                  Agenda
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewTab === "zoom"}
                  className={previewTab === "zoom" ? "is-active" : ""}
                  onClick={() => setPreviewTab("zoom")}
                >
                  Zoom
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewTab === "historial"}
                  className={previewTab === "historial" ? "is-active" : ""}
                  onClick={() => setPreviewTab("historial")}
                >
                  Bitácora
                </button>
              </div>
            </div>

            {previewTab === "agenda" && (
              <div className="landing-preview-body">
                <div className="landing-preview-header">
                  <div>
                    <h3>Martes · 4 sesiones programadas</h3>
                    <p className="landing-preview-sub">Consultorio 204 y sesiones en línea</p>
                  </div>
                  <span className="landing-status-tag">Al día</span>
                </div>

                <div className="landing-timeline">
                  <div className="landing-timeline-item is-highlighted">
                    <span className="landing-time tabular-nums">10:00</span>
                    <div className="landing-timeline-content">
                      <strong>Andrea López · Terapia individual</strong>
                      <span>En línea · Enlace Zoom listo</span>
                    </div>
                    <span className="landing-badge landing-badge--accent">Próxima</span>
                  </div>
                  <div className="landing-timeline-item">
                    <span className="landing-time tabular-nums">11:30</span>
                    <div className="landing-timeline-content">
                      <strong>Carlos Méndez · Seguimiento semanal</strong>
                      <span>Presencial · Consultorio 204</span>
                    </div>
                    <span className="landing-badge">Confirmada</span>
                  </div>
                  <div className="landing-timeline-item">
                    <span className="landing-time tabular-nums">16:00</span>
                    <div className="landing-timeline-content">
                      <strong>Mariana Silva · Primera valoración</strong>
                      <span>En línea · Recordatorio enviado</span>
                    </div>
                    <span className="landing-badge">Confirmada</span>
                  </div>
                </div>
              </div>
            )}

            {previewTab === "zoom" && (
              <div className="landing-preview-body">
                <div className="landing-preview-header">
                  <div>
                    <h3>Sala virtual creada automáticamente</h3>
                    <p className="landing-preview-sub">Integración directa con Zoom</p>
                  </div>
                  <span className="landing-status-tag">Activo</span>
                </div>

                <div className="landing-zoom-card">
                  <div className="landing-zoom-row">
                    <div className="landing-zoom-icon">
                      <Video size={18} />
                    </div>
                    <div>
                      <strong>Sesión en línea · 60 min</strong>
                      <p>Acceso directo para terapeuta y paciente sin copiar enlaces manuales.</p>
                    </div>
                  </div>
                  <div className="landing-zoom-meta">
                    <span>Estado: Sala lista</span>
                    <span>Duración fija: 60 min</span>
                  </div>
                </div>
              </div>
            )}

            {previewTab === "historial" && (
              <div className="landing-preview-body">
                <div className="landing-preview-header">
                  <div>
                    <h3>Notas protegidas por paciente</h3>
                    <p className="landing-preview-sub">Expediente clínico estructurado</p>
                  </div>
                  <span className="landing-status-tag">Confidencial</span>
                </div>

                <div className="landing-note-card">
                  <div className="landing-note-meta">
                    <strong>Diagnóstico:</strong> Manejo de estrés laboral
                  </div>
                  <p>
                    Avance sostenido en higiene del sueño y pausas activas. Se mantiene seguimiento semanal con
                    ejercicios de registro emocional.
                  </p>
                  <div className="landing-note-tags">
                    <span>Sesión #6</span>
                    <span>Visible solo para el especialista</span>
                  </div>
                </div>
              </div>
            )}

            <div className="landing-preview-footer">
              <span>
                <Users size={14} />
                Psicólogos · Pacientes · Administración
              </span>
              <span className="tabular-nums">Acceso web</span>
            </div>
          </div>
        </section>

        <section className="landing-section landing-problem landing-reveal" style={{ "--delay": "0.05s" } as CSSProperties}>
          <div>
            <h2 className="landing-section-title">Menos tareas administrativas. Más presencia en cada consulta.</h2>
            <p className="landing-section-text">
              Centraliza horarios, sesiones virtuales y bitácora clínica sin dispersarte entre chats, hojas de cálculo y
              recordatorios manuales.
            </p>
          </div>
          <ul className="landing-list">
            <li>Confirmaciones y reagendamientos claros en un mismo flujo.</li>
            <li>Historial clínico estructurado y listo antes de cada sesión.</li>
            <li>Reportes de citas y horas de terapia listos para exportar.</li>
          </ul>
        </section>

        <section id="funcionalidades" className="landing-section">
          <div className="landing-section-header landing-reveal" style={{ "--delay": "0.05s" } as CSSProperties}>
            <h2 className="landing-section-title">Todo lo que necesitas para tu práctica</h2>
            <p className="landing-section-text">
              Herramientas pensadas para el ritmo real de una consulta psicológica.
            </p>
          </div>
          <div className="landing-grid">
            {features.map((item, index) => {
              const Icon = item.icon;
              return (
                <article
                  className="landing-card landing-reveal"
                  style={{ "--delay": `${0.05 + index * 0.04}s` } as CSSProperties}
                  key={item.title}
                >
                  <div className="landing-card-icon">
                    <Icon size={18} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section id="para-quien" className="landing-section landing-split">
          <div className="landing-section-header landing-reveal" style={{ "--delay": "0.05s" } as CSSProperties}>
            <h2 className="landing-section-title">Diseñado para cada perfil de tu consultorio</h2>
            <p className="landing-section-text">
              Ya trabajes de forma independiente o coordines un equipo clínico, cada rol tiene las herramientas exactas
              que necesita.
            </p>
          </div>
          <div className="landing-split-grid">
            {[
              {
                title: "Psicólogos independientes",
                text: "Controla tu disponibilidad, lleva bitácoras clínicas y consulta métricas de tus sesiones.",
              },
              {
                title: "Clínicas y equipos",
                text: "Aprueba altas de especialistas, coordina agendas y mantén un estándar ordenado de atención.",
              },
              {
                title: "Pacientes",
                text: "Solicita o reagenda citas según disponibilidad real y accede a tus sesiones virtuales en un clic.",
              },
            ].map((item, index) => (
              <article
                className="landing-panel landing-reveal"
                style={{ "--delay": `${0.06 + index * 0.05}s` } as CSSProperties}
                key={item.title}
              >
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="seguridad" className="landing-section landing-trust">
          <div className="landing-section-header landing-reveal" style={{ "--delay": "0.05s" } as CSSProperties}>
            <h2 className="landing-section-title">Seguridad y confianza en cada sesión</h2>
            <p className="landing-section-text">
              La información clínica se resguarda con permisos diferenciados y sesiones autenticadas.
            </p>
          </div>
          <div className="landing-trust-grid">
            <div className="landing-metrics landing-reveal" style={{ "--delay": "0.08s" } as CSSProperties}>
              <div>
                <h3>Privacidad clínica</h3>
                <p>Notas confidenciales separadas por especialista y paciente.</p>
              </div>
              <div>
                <h3>Acceso controlado por rol</h3>
                <p>Rutas y vistas diferenciadas para administración, especialistas y pacientes.</p>
              </div>
              <div>
                <h3>Disponibilidad continua</h3>
                <p>Tu agenda y expedientes accesibles desde escritorio, tablet o móvil.</p>
              </div>
            </div>
            <div className="landing-trust-card landing-reveal" style={{ "--delay": "0.12s" } as CSSProperties}>
              <p className="landing-quote">
                &ldquo;Tener la agenda, las sesiones en línea y la bitácora clínica en el mismo lugar redujo el trabajo
                administrativo y me dio claridad en cada seguimiento.&rdquo;
              </p>
              <p className="landing-quote-author">Especialista en Psicología Clínica</p>
              <div className="landing-trust-badges">
                <span>Privacidad</span>
                <span>Calidez</span>
                <span>Orden clínico</span>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-section landing-cta">
          <div className="landing-cta-inner landing-reveal" style={{ "--delay": "0.05s" } as CSSProperties}>
            <div>
              <h2>¿Listo para ordenar tu práctica clínica?</h2>
              <p>Accede a la plataforma y comienza a gestionar tu agenda y expedientes hoy mismo.</p>
            </div>
            <div className="landing-cta-actions">
              <a className="landing-button" href="/app">
                Entrar a la plataforma
                <ArrowRight size={16} />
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
          <div className="landing-section-header landing-reveal" style={{ "--delay": "0.05s" } as CSSProperties}>
            <h2 className="landing-section-title">Preguntas frecuentes</h2>
            <p className="landing-section-text">Lo esencial antes de empezar.</p>
          </div>
          <div className="landing-faq-grid">
            {[
              {
                q: "¿Qué necesito para empezar?",
                a: "Solo conexión a internet y tu cuenta activa para comenzar a configurar horarios y citas.",
              },
              {
                q: "¿Soporta sesiones presenciales y en línea?",
                a: "Sí. Puedes alternar ambas modalidades y generar reuniones de Zoom automáticamente para citas en línea.",
              },
              {
                q: "¿Funciona en móvil?",
                a: "Sí, la interfaz se adapta a escritorio, tablet y teléfono móvil.",
              },
              {
                q: "¿Cómo se aprueban nuevas cuentas de psicólogos?",
                a: "El registro de especialistas pasa por una bandeja de validación administrativa con cédula profesional.",
              },
            ].map((item, index) => (
              <article
                className="landing-faq-item landing-reveal"
                style={{ "--delay": `${0.06 + index * 0.04}s` } as CSSProperties}
                key={item.q}
              >
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-section landing-logo-showcase">
          <div className="landing-logo-wrap landing-reveal" style={{ "--delay": "0.05s" } as CSSProperties}>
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
