import { AppDataSource } from '../config/database';
import { Pais } from '../entities/pais.entity';
import { Provincia } from '../entities/provincia.entity';
import { Localidad } from '../entities/localidad.entity';
import { Barrio } from '../entities/barrio.entity';
import { TipoDocumento } from '../entities/tipo-documento.entity';
import { UnidadMedida } from '../entities/unidad-medida.entity';
import tucumanLocalidades from './data/tucuman-localidades.json';

async function upsertPais(nombre: string, codigo_iso: string, codigo_llamada: string) {
  const repo = AppDataSource.getRepository(Pais);
  let pais = await repo.findOne({ where: { codigo_iso } });
  if (!pais) {
    pais = repo.create({ nombre, codigo_iso, codigo_llamada, activo: true });
  } else {
    pais.nombre = nombre;
    pais.codigo_llamada = codigo_llamada;
    pais.activo = true;
  }
  return repo.save(pais);
}

async function upsertProvincia(nombre: string, id_pais: number) {
  const repo = AppDataSource.getRepository(Provincia);
  let prov = await repo.findOne({ where: { nombre, id_pais } });
  if (!prov) {
    prov = repo.create({ nombre, id_pais, activo: true });
  } else {
    prov.activo = true;
  }
  return repo.save(prov);
}

async function upsertLocalidad(nombre: string, id_provincia: number, codigo_postal?: string) {
  const repo = AppDataSource.getRepository(Localidad);
  let loc = await repo.findOne({ where: { nombre, id_provincia } });
  if (!loc) {
    loc = repo.create({ nombre, id_provincia, codigo_postal: codigo_postal || null as any, activo: true });
  } else {
    loc.codigo_postal = codigo_postal || loc.codigo_postal;
    loc.activo = true;
  }
  return repo.save(loc);
}

async function upsertBarrio(nombre: string, id_localidad: number) {
  const repo = AppDataSource.getRepository(Barrio);
  let b = await repo.findOne({ where: { nombre, id_localidad } });
  if (!b) {
    b = repo.create({ nombre, id_localidad, activo: true });
  } else {
    b.activo = true;
  }
  return repo.save(b);
}

async function upsertTipoDocumento(nombre: string, abreviatura: string, descripcion?: string) {
  const repo = AppDataSource.getRepository(TipoDocumento);
  let td = await repo.findOne({ where: [{ abreviatura }, { nombre }] });
  if (!td) {
    td = repo.create({ nombre, abreviatura, descripcion: descripcion || null as any, activo: true });
  } else {
    td.nombre = nombre;
    td.descripcion = descripcion || td.descripcion;
    td.activo = true;
  }
  return repo.save(td);
}

async function upsertUnidadMedida(nombre: string, abreviatura: string, permite_decimales: boolean, descripcion?: string) {
  const repo = AppDataSource.getRepository(UnidadMedida);
  let u = await repo.findOne({ where: [{ abreviatura }, { nombre }] });
  if (!u) {
    u = repo.create({ nombre, abreviatura, permite_decimales, descripcion: descripcion || null as any, activo: true });
  } else {
    u.nombre = nombre;
    u.permite_decimales = permite_decimales;
    u.descripcion = descripcion || u.descripcion;
    u.activo = true;
  }
  return repo.save(u);
}

async function run() {
  try {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    await AppDataSource.initialize();

    // Tipos de Documento básicos
    const tipos = [
      { nombre: 'Documento Nacional de Identidad', abreviatura: 'DNI' },
      { nombre: 'Libreta de Enrolamiento', abreviatura: 'LE' },
      { nombre: 'Libreta Cívica', abreviatura: 'LC' },
      { nombre: 'Pasaporte', abreviatura: 'PAS' },
      { nombre: 'CUIT/CUIL', abreviatura: 'CUIT' },
    ];
    for (const t of tipos) {
      await upsertTipoDocumento(t.nombre, t.abreviatura);
    }

    // País: Argentina
    const ar = await upsertPais('Argentina', 'AR', '+54');

    // Provincias de Argentina (23 + CABA)
    const provincias = [
      'Ciudad Autónoma de Buenos Aires',
      'Buenos Aires',
      'Catamarca',
      'Chaco',
      'Chubut',
      'Córdoba',
      'Corrientes',
      'Entre Ríos',
      'Formosa',
      'Jujuy',
      'La Pampa',
      'La Rioja',
      'Mendoza',
      'Misiones',
      'Neuquén',
      'Río Negro',
      'Salta',
      'San Juan',
      'San Luis',
      'Santa Cruz',
      'Santa Fe',
      'Santiago del Estero',
      'Tierra del Fuego',
      'Tucumán',
    ];

    const provMap: Record<string, Provincia> = {};
    for (const nombre of provincias) {
      const p = await upsertProvincia(nombre, ar.id);
      provMap[nombre] = p;
    }

  // Localidades principales por provincia (muestra inicial)
    const localidadesSeed: Array<{ nombre: string; provincia: string; cp?: string }> = [
      { nombre: 'Ciudad Autónoma de Buenos Aires', provincia: 'Ciudad Autónoma de Buenos Aires', cp: 'C1000' },
      { nombre: 'La Plata', provincia: 'Buenos Aires', cp: '1900' },
      { nombre: 'Mar del Plata', provincia: 'Buenos Aires', cp: '7600' },
      { nombre: 'Córdoba', provincia: 'Córdoba', cp: '5000' },
      { nombre: 'Rosario', provincia: 'Santa Fe', cp: '2000' },
      { nombre: 'Mendoza', provincia: 'Mendoza', cp: '5500' },
      { nombre: 'San Miguel de Tucumán', provincia: 'Tucumán', cp: '4000' },
      { nombre: 'Neuquén', provincia: 'Neuquén', cp: '8300' },
      { nombre: 'Posadas', provincia: 'Misiones', cp: '3300' },
      { nombre: 'Resistencia', provincia: 'Chaco', cp: '3500' },
      { nombre: 'Corrientes', provincia: 'Corrientes', cp: '3400' },
      { nombre: 'Paraná', provincia: 'Entre Ríos', cp: '3100' },
      { nombre: 'San Salvador de Jujuy', provincia: 'Jujuy', cp: '4600' },
      { nombre: 'Salta', provincia: 'Salta', cp: '4400' },
      { nombre: 'San Juan', provincia: 'San Juan', cp: '5400' },
      { nombre: 'San Luis', provincia: 'San Luis', cp: '5700' },
      { nombre: 'Catamarca', provincia: 'Catamarca', cp: '4700' },
      { nombre: 'La Rioja', provincia: 'La Rioja', cp: '5300' },
      { nombre: 'Formosa', provincia: 'Formosa', cp: '3600' },
      { nombre: 'Santiago del Estero', provincia: 'Santiago del Estero', cp: '4200' },
      { nombre: 'Santa Rosa', provincia: 'La Pampa', cp: '6300' },
      { nombre: 'Rawson', provincia: 'Chubut', cp: '9103' },
      { nombre: 'Viedma', provincia: 'Río Negro', cp: '8500' },
      { nombre: 'Ushuaia', provincia: 'Tierra del Fuego', cp: '9410' },
      { nombre: 'Río Gallegos', provincia: 'Santa Cruz', cp: '9400' },
    ];

  const locMap: Record<string, Localidad> = {};
    for (const l of localidadesSeed) {
      const prov = provMap[l.provincia];
      if (!prov) continue;
      const created = await upsertLocalidad(l.nombre, prov.id, l.cp);
      locMap[`${l.nombre}|${l.provincia}`] = created;
    }

    // Cargar todas las localidades de Tucumán (ampliación solicitada)
    const provTuc = provMap['Tucumán'];
    if (provTuc) {
      for (const item of tucumanLocalidades as Array<{ nombre: string; cp?: string }>) {
        await upsertLocalidad(item.nombre, provTuc.id, item.cp);
      }
    }

    // Barrios de ejemplo para CABA (opcional)
    const caba = provMap['Ciudad Autónoma de Buenos Aires'];
    const cabaLoc = caba ? locMap['Ciudad Autónoma de Buenos Aires|Ciudad Autónoma de Buenos Aires'] : undefined;
    if (cabaLoc) {
      await upsertBarrio('Palermo', cabaLoc.id);
      await upsertBarrio('Recoleta', cabaLoc.id);
      await upsertBarrio('Belgrano', cabaLoc.id);
    }

    // Unidades de medida comunes
    const unidades: Array<[string,string,boolean,string?]> = [
      ['Unidad','u', false],
      ['Caja','cj', false],
      ['Par','par', false],
      ['Kilogramo','kg', true],
      ['Gramo','g', true],
      ['Tonelada','t', true],
      ['Litro','L', true],
      ['Mililitro','ml', true],
      ['Metro','m', true],
      ['Centímetro','cm', true],
      ['Metro cuadrado','m²', true],
      ['Metro cúbico','m³', true],
      ['Rollo','rollo', false],
      ['Pack','pack', false],
      ['Bolsa','bolsa', false],
    ];
    for (const [nombre, abrev, dec, desc] of unidades) {
      await upsertUnidadMedida(nombre, abrev, dec, desc);
    }

    console.log('✅ Seed de Argentina completado');
    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en seed de Argentina:', error);
    if (AppDataSource.isInitialized) await AppDataSource.destroy();
    process.exit(1);
  }
}

run();
