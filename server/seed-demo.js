require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('./db');

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'Demo1234!';

async function ensureUser({ nombre, apellidoPaterno, apellidoMaterno, correo, telefono, rol, hash }) {
  const existing = await db.query('SELECT usuarioid FROM usuarios WHERE correo = $1', [correo]);
  if (existing.rows.length > 0) {
    return existing.rows[0].usuarioid;
  }
  const inserted = await db.query(
    `INSERT INTO usuarios (nombre, apellidopaterno, apellidomaterno, correo, contrasenahash, telefono, rol, activo)
     VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)
     RETURNING usuarioid`,
    [nombre, apellidoPaterno, apellidoMaterno, correo, hash, telefono, rol]
  );
  return inserted.rows[0].usuarioid;
}

async function seed() {
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // 1. Admin
  await ensureUser({
    nombre: 'Admin',
    apellidoPaterno: 'PsicoAgenda',
    apellidoMaterno: null,
    correo: 'admin@psicoagenda.demo',
    telefono: '3110000001',
    rol: 'admin',
    hash,
  });

  // 2. Psicóloga demo
  const psicoUserId = await ensureUser({
    nombre: 'Sofia',
    apellidoPaterno: 'Morales',
    apellidoMaterno: 'Vega',
    correo: 'dra.sofia@psicoagenda.demo',
    telefono: '3111234567',
    rol: 'psicologa',
    hash,
  });

  let psicoRes = await db.query('SELECT psicologaid FROM psicologas WHERE usuarioid = $1', [psicoUserId]);
  let psicologaId;
  if (psicoRes.rows.length > 0) {
    psicologaId = psicoRes.rows[0].psicologaid;
  } else {
    psicoRes = await db.query(
      `INSERT INTO psicologas (usuarioid, cedulaprofesional, especialidad, descripcion, consultorio)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING psicologaid`,
      [
        psicoUserId,
        '8472910',
        'Psicologia Clinica y Terapia Cognitivo-Conductual',
        'Atencion a adultos y jovenes en ansiedad, estres y bienestar emocional.',
        'Consultorio 204, Torre Medica Centro',
      ]
    );
    psicologaId = psicoRes.rows[0].psicologaid;
  }

  // Horarios de agenda (Lunes a Sabado)
  const existingAgenda = await db.query('SELECT COUNT(*)::int AS total FROM agendas WHERE psicologaid = $1', [psicologaId]);
  if (existingAgenda.rows[0].total === 0) {
    const dias = [
      ['Lunes', '09:00', '18:00'],
      ['Martes', '09:00', '18:00'],
      ['Miercoles', '09:00', '18:00'],
      ['Jueves', '09:00', '18:00'],
      ['Viernes', '09:00', '17:00'],
      ['Sabado', '09:00', '14:00'],
    ];
    for (const [dia, inicio, fin] of dias) {
      await db.query(
        'INSERT INTO agendas (psicologaid, diasemana, horainicio, horafin, disponible) VALUES ($1, $2, $3, $4, TRUE)',
        [psicologaId, dia, inicio, fin]
      );
    }
  }

  // 3. Paciente demo
  const pacUserId = await ensureUser({
    nombre: 'Carlos',
    apellidoPaterno: 'Mendez',
    apellidoMaterno: 'Ruiz',
    correo: 'carlos.demo@psicoagenda.demo',
    telefono: '3119876543',
    rol: 'paciente',
    hash,
  });

  let pacRes = await db.query('SELECT pacienteid FROM pacientes WHERE usuarioid = $1', [pacUserId]);
  let pacienteId;
  if (pacRes.rows.length > 0) {
    pacienteId = pacRes.rows[0].pacienteid;
  } else {
    pacRes = await db.query(
      `INSERT INTO pacientes (usuarioid, fechanacimiento, genero, direccion, motivoconsulta, contactoemergencia, telemergencia, sesionescompletadas)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 1)
       RETURNING pacienteid`,
      [
        pacUserId,
        '1996-05-14',
        'Masculino',
        'Av. Insurgentes 410, Tepic',
        'Manejo de estres laboral y habitos de sueno',
        'Laura Mendez',
        '3115550199',
      ]
    );
    pacienteId = pacRes.rows[0].pacienteid;
  }

  // Relacion psicologa-paciente
  await db.query(
    'INSERT INTO psicologas_pacientes (psicologaid, pacienteid) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [psicologaId, pacienteId]
  );

  // Citas demo (1 completada hace 7 dias + 1 confirmada dentro de 2 dias)
  const existingCitas = await db.query('SELECT COUNT(*)::int AS total FROM citas WHERE pacienteid = $1', [pacienteId]);
  if (existingCitas.rows[0].total === 0) {
    const pasada = await db.query(
      `INSERT INTO citas (pacienteid, psicologaid, fechahora, duracionmin, estado, modalidad, notaspaciente, notaspsicologa)
       VALUES ($1, $2, date_trunc('hour', NOW() - INTERVAL '7 days') + INTERVAL '10 hours', 60, 'Completada', 'Presencial',
               'Primera sesion de evaluacion.', 'Buena disposicion. Se acuerdan tecnicas de higiene del sueno.')
       RETURNING citaid`,
      [pacienteId, psicologaId]
    );

    await db.query(
      `INSERT INTO historialclinico (pacienteid, citaid, psicologaid, diagnostico, tratamiento, observaciones, esconfidencial)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE)`,
      [
        pacienteId,
        pasada.rows[0].citaid,
        psicologaId,
        'Estres laboral leve',
        'Terapia cognitivo-conductual semanal y registro de sueno',
        'Paciente motivado, sin antecedentes de riesgo.',
      ]
    );

    await db.query(
      `INSERT INTO citas (pacienteid, psicologaid, fechahora, duracionmin, estado, modalidad, notaspaciente)
       VALUES ($1, $2, date_trunc('day', NOW() + INTERVAL '2 days') + INTERVAL '11 hours', 60, 'Confirmada', 'Presencial',
               'Seguimiento semanal.')`,
      [pacienteId, psicologaId]
    );
  }

  console.log('Seed demo completado:');
  console.log('  Admin:     admin@psicoagenda.demo / ' + DEMO_PASSWORD);
  console.log('  Psicologa: dra.sofia@psicoagenda.demo / ' + DEMO_PASSWORD);
  console.log('  Paciente:  carlos.demo@psicoagenda.demo / ' + DEMO_PASSWORD);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Error ejecutando seed-demo:', err);
  process.exit(1);
});
