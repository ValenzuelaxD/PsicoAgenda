-- =============================================
-- PsicoAgenda - Esquema completo inicial (PostgreSQL)
-- Idempotente: seguro para ejecutar en BD nueva o existente.
-- =============================================

CREATE TABLE IF NOT EXISTS Usuarios (
  UsuarioID         SERIAL PRIMARY KEY,
  Nombre            VARCHAR(100)  NOT NULL,
  ApellidoPaterno   VARCHAR(100)  NOT NULL,
  ApellidoMaterno   VARCHAR(100),
  Correo            VARCHAR(150)  NOT NULL UNIQUE,
  ContrasenaHash    VARCHAR(256)  NOT NULL,
  Telefono          VARCHAR(15),
  Rol               VARCHAR(20)   NOT NULL CHECK (Rol IN ('paciente', 'psicologa', 'admin')),
  FotoPerfil        VARCHAR(500),
  FotoPerfil_Mime   VARCHAR(50),
  FotoPerfil_Data   BYTEA,
  ImagenTema_Mime   VARCHAR(50),
  ImagenTema_Data   BYTEA,
  ImagenTema_Nombre VARCHAR(255),
  Activo            BOOLEAN       NOT NULL DEFAULT TRUE,
  FechaRegistro     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  TokenRecuperacion VARCHAR(256),
  TokenExpiracion   TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Psicologas (
  PsicologaID        SERIAL PRIMARY KEY,
  UsuarioID          INTEGER NOT NULL UNIQUE,
  CedulaProfesional  VARCHAR(20)  NOT NULL UNIQUE,
  Especialidad       VARCHAR(150) NOT NULL,
  Descripcion        VARCHAR(500),
  Consultorio        VARCHAR(200),
  FOREIGN KEY (UsuarioID) REFERENCES Usuarios(UsuarioID)
);

CREATE TABLE IF NOT EXISTS Pacientes (
  PacienteID          SERIAL PRIMARY KEY,
  UsuarioID           INTEGER NOT NULL UNIQUE,
  FechaNacimiento     DATE,
  Genero              VARCHAR(20) CHECK (Genero IN ('Masculino', 'Femenino', 'Otro', 'Prefiero no decir')),
  Direccion           VARCHAR(300),
  MotivoConsulta      VARCHAR(500),
  ContactoEmergencia  VARCHAR(100),
  TelEmergencia       VARCHAR(15),
  FechaAlta           DATE DEFAULT CURRENT_DATE,
  SesionesCompletadas INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (UsuarioID) REFERENCES Usuarios(UsuarioID)
);

CREATE TABLE IF NOT EXISTS Agendas (
  AgendaID     SERIAL PRIMARY KEY,
  PsicologaID  INTEGER NOT NULL,
  DiaSemana    VARCHAR(15) NOT NULL CHECK (DiaSemana IN ('Lunes','Martes','Miercoles','Jueves','Viernes','Sabado','Domingo')),
  HoraInicio   TIME NOT NULL,
  HoraFin      TIME NOT NULL,
  Disponible   BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (PsicologaID) REFERENCES Psicologas(PsicologaID),
  CHECK (HoraFin > HoraInicio)
);

CREATE TABLE IF NOT EXISTS Citas (
  CitaID             SERIAL PRIMARY KEY,
  PacienteID         INTEGER NOT NULL,
  PsicologaID        INTEGER NOT NULL,
  FechaHora          TIMESTAMP     NOT NULL,
  DuracionMin        INTEGER       NOT NULL DEFAULT 60 CHECK (DuracionMin > 0),
  Estado             VARCHAR(20)   NOT NULL DEFAULT 'Pendiente' CHECK (Estado IN ('Pendiente','Confirmada','Cancelada','Completada','Reagendada')),
  Modalidad          VARCHAR(20)   NOT NULL DEFAULT 'Presencial' CHECK (Modalidad IN ('Presencial','En linea')),
  NotasPaciente      VARCHAR(500),
  NotasPsicologa     VARCHAR(500),
  FechaCreacion      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  FechaModificacion  TIMESTAMP,
  FOREIGN KEY (PacienteID) REFERENCES Pacientes(PacienteID),
  FOREIGN KEY (PsicologaID) REFERENCES Psicologas(PsicologaID),
  UNIQUE (PsicologaID, FechaHora)
);

CREATE TABLE IF NOT EXISTS SolicitudesReagenda (
  SolicitudID      SERIAL PRIMARY KEY,
  CitaID           INTEGER NOT NULL,
  NuevaFechaHora   TIMESTAMP     NOT NULL,
  Motivo           VARCHAR(300),
  EstadoSolicitud  VARCHAR(20)   NOT NULL DEFAULT 'Pendiente' CHECK (EstadoSolicitud IN ('Pendiente','Aprobada','Rechazada')),
  FechaSolicitud   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (CitaID) REFERENCES Citas(CitaID)
);

CREATE TABLE IF NOT EXISTS HistorialClinico (
  HistorialID    SERIAL PRIMARY KEY,
  PacienteID     INTEGER NOT NULL,
  CitaID         INTEGER,
  PsicologaID    INTEGER NOT NULL,
  FechaEntrada   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  Diagnostico    VARCHAR(300),
  Tratamiento    VARCHAR(500),
  Observaciones  TEXT,
  EsConfidencial BOOLEAN       NOT NULL DEFAULT TRUE,
  FOREIGN KEY (PacienteID) REFERENCES Pacientes(PacienteID),
  FOREIGN KEY (CitaID) REFERENCES Citas(CitaID),
  FOREIGN KEY (PsicologaID) REFERENCES Psicologas(PsicologaID)
);

CREATE TABLE IF NOT EXISTS Notificaciones (
  NotificacionID  SERIAL PRIMARY KEY,
  UsuarioID       INTEGER NOT NULL,
  CitaID          INTEGER,
  Tipo            VARCHAR(50)  NOT NULL CHECK (Tipo IN ('Recordatorio','Confirmacion','Cancelacion','Reagenda','Sistema')),
  Mensaje         VARCHAR(500) NOT NULL,
  Leida           BOOLEAN      NOT NULL DEFAULT FALSE,
  FechaEnvio      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (UsuarioID) REFERENCES Usuarios(UsuarioID),
  FOREIGN KEY (CitaID) REFERENCES Citas(CitaID)
);

CREATE TABLE IF NOT EXISTS SolicitudesRegistroPsicologas (
  SolicitudID             SERIAL PRIMARY KEY,
  Nombre                  VARCHAR(100)  NOT NULL,
  ApellidoPaterno         VARCHAR(100)  NOT NULL,
  ApellidoMaterno         VARCHAR(100),
  Correo                  VARCHAR(150)  NOT NULL,
  ContrasenaHash          VARCHAR(256)  NOT NULL,
  Telefono                VARCHAR(15),
  CedulaProfesional       VARCHAR(20)   NOT NULL,
  Especialidad            VARCHAR(150),
  EstadoSolicitud         VARCHAR(20)   NOT NULL DEFAULT 'Pendiente'
                                      CHECK (EstadoSolicitud IN ('Pendiente', 'Aprobada', 'Rechazada')),
  MotivoRevision          VARCHAR(500),
  UsuarioAdminRevisionID  INTEGER,
  UsuarioCreadoID         INTEGER,
  FechaSolicitud          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FechaRevision           TIMESTAMP,
  FOREIGN KEY (UsuarioAdminRevisionID) REFERENCES Usuarios(UsuarioID),
  FOREIGN KEY (UsuarioCreadoID) REFERENCES Usuarios(UsuarioID)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_solicitudes_psico_correo_pendiente
  ON SolicitudesRegistroPsicologas (Correo)
  WHERE EstadoSolicitud = 'Pendiente';

CREATE UNIQUE INDEX IF NOT EXISTS uq_solicitudes_psico_cedula_pendiente
  ON SolicitudesRegistroPsicologas (CedulaProfesional)
  WHERE EstadoSolicitud = 'Pendiente';

CREATE INDEX IF NOT EXISTS ix_solicitudes_psico_estado_fecha
  ON SolicitudesRegistroPsicologas (EstadoSolicitud, FechaSolicitud DESC);

CREATE TABLE IF NOT EXISTS Psicologas_Pacientes (
  PsicologaID INTEGER NOT NULL REFERENCES Psicologas(PsicologaID) ON DELETE CASCADE,
  PacienteID  INTEGER NOT NULL REFERENCES Pacientes(PacienteID) ON DELETE CASCADE,
  CreadoEn    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (PsicologaID, PacienteID)
);

CREATE INDEX IF NOT EXISTS ix_psicologas_pacientes_paciente
  ON Psicologas_Pacientes (PacienteID);

CREATE TABLE IF NOT EXISTS citas_virtuales (
  citaid INTEGER PRIMARY KEY,
  zoom_meeting_id VARCHAR(64),
  zoom_join_url TEXT,
  zoom_start_url TEXT,
  zoom_password VARCHAR(120),
  zoom_status VARCHAR(20) NOT NULL DEFAULT 'pendiente'
    CHECK (zoom_status IN ('pendiente', 'creada', 'actualizada', 'cancelada', 'error')),
  integration_attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (citaid) REFERENCES citas(citaid) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_citas_virtuales_zoom_meeting_id
  ON citas_virtuales (zoom_meeting_id)
  WHERE zoom_meeting_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS ix_citas_virtuales_zoom_status
  ON citas_virtuales (zoom_status, updated_at DESC);

CREATE TABLE IF NOT EXISTS correos_cita (
  correoid SERIAL PRIMARY KEY,
  citaid INTEGER NOT NULL,
  destinatario VARCHAR(150) NOT NULL,
  tipo VARCHAR(20) NOT NULL
    CHECK (tipo IN ('confirmacion', 'reagenda', 'cancelacion', 'sistema')),
  asunto VARCHAR(255) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'enviado', 'error')),
  provider_message_id VARCHAR(255),
  intentos INTEGER NOT NULL DEFAULT 0,
  ultimo_error TEXT,
  enviado_en TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (citaid) REFERENCES citas(citaid) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_correos_cita_citaid
  ON correos_cita (citaid, created_at DESC);

CREATE INDEX IF NOT EXISTS ix_correos_cita_estado
  ON correos_cita (estado, updated_at DESC);
