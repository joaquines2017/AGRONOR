import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Grid,
  Alert,
  Box,
  Switch,
  FormControlLabel,
  Typography,
  CircularProgress,
} from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Cliente, CreateClienteDto, UpdateClienteDto, Provincia, Localidad, TipoDocumento, Barrio } from '../types';
import { clienteService } from '../services/clienteService';
import { catalogoService } from '../services/catalogoService';

interface Props {
  open: boolean;
  onClose: (updated?: boolean) => void;
  cliente?: Cliente | null;
}

const cuitPattern = /^\d{2}-\d{8}-\d{1}$/; // XX-XXXXXXXX-X

const baseSchema = {
  razon_social: Yup.string().max(100),
  id_tipo_documento: Yup.number().required('Tipo de documento requerido'),
  numero_documento: Yup.string().required('Número de documento requerido').max(20),
  nombres: Yup.string().max(50),
  apellidos: Yup.string().max(50),
  correo: Yup.string().email('Correo inválido'),
  telefono: Yup.string().max(20),
  cuit_cuil: Yup.string().matches(cuitPattern, 'Formato CUIT/CUIL: XX-XXXXXXXX-X').optional(),
  id_pais: Yup.number().required('País requerido'),
  id_provincia: Yup.number().required('Provincia requerida'),
  id_localidad: Yup.number().required('Localidad requerida'),
  // 'direccion' se construirá desde calle/número/piso/depto
  calle: Yup.string().max(120).optional(),
  numero: Yup.string().max(20).optional(),
  piso: Yup.string().max(20).optional(),
  depto: Yup.string().max(20).optional(),
  // Removed: entre_calles, referencia (no indispensables)
  codigo_postal: Yup.string().max(10).optional(),
  activo: Yup.boolean().optional(),
};

const validationSchema = Yup.object(baseSchema).test(
  'razon-o-nombres',
  'Debe completar Razón Social o bien Nombres y Apellidos',
  function (values) {
    const hasRazon = !!values.razon_social && values.razon_social.trim().length > 0;
    const hasPerson = !!values.nombres && values.nombres.trim().length > 0 && !!values.apellidos && values.apellidos.trim().length > 0;
    return hasRazon || hasPerson;
  }
);

const formatCuit = (value: string) => {
  const digits = (value || '').replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 10) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  return `${digits.slice(0, 2)}-${digits.slice(2, 10)}-${digits.slice(10)}`;
};

const ClienteFormDialog = ({ open, onClose, cliente }: Props) => {
  // País oculto (se fija a Argentina si existe)
  const [provincias, setProvincias] = useState<Provincia[]>([]);
  const [localidades, setLocalidades] = useState<Localidad[]>([]);
  const [barrios, setBarrios] = useState<Barrio[]>([]);
  const [loadingProvincia, setLoadingProvincia] = useState(false);
  const [loadingLocalidad, setLoadingLocalidad] = useState(false);
  const [loadingBarrio, setLoadingBarrio] = useState(false);
  // const [provinciaInput, setProvinciaInput] = useState('');
  // Localidades se cargan completas por provincia (filtro local en Autocomplete)
  const [tiposDocumento, setTiposDocumento] = useState<TipoDocumento[]>([]);
  const [error, setError] = useState<string | null>(null);
  const normalize = (s: string) => (s || '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const provinciaFilter = (options: Provincia[], params: any) => {
    const input = normalize(params.inputValue);
    return options.filter((o) => normalize(o?.nombre || '').includes(input));
  };
  const localidadFilter = (options: Localidad[], params: any) => {
    const input = normalize(params.inputValue);
    return options.filter((o) => normalize(`${o?.nombre || ''} ${o?.codigo_postal || ''}`).includes(input));
  };
  const barrioFilter = (options: Barrio[], params: any) => {
    const input = normalize(params.inputValue);
    return options.filter((o) => normalize(o?.nombre || '').includes(input));
  };

  const formik = useFormik({
    initialValues: {
      razon_social: cliente?.razon_social || '',
      id_tipo_documento: cliente?.id_tipo_documento || '',
      numero_documento: cliente?.numero_documento || '',
      nombres: cliente?.nombres || '',
      apellidos: cliente?.apellidos || '',
      correo: cliente?.correo || '',
      telefono: cliente?.telefono || '',
      cuit_cuil: cliente?.cuit_cuil || '',
      condicion_iva: (cliente as any)?.condicion_iva || '',
      id_pais: cliente?.id_pais || '',
      id_provincia: cliente?.id_provincia || '',
      id_localidad: cliente?.id_localidad || '',
      id_barrio: cliente?.id_barrio || '',
      barrio_texto: (cliente as any)?.barrio_texto || cliente?.barrio?.nombre || '',
      tipo_domicilio: (cliente as any)?.tipo_domicilio || 'personal',
      direccion: cliente?.direccion || '',
      calle: cliente?.calle || '',
      numero: cliente?.numero || '',
      piso: cliente?.piso || '',
      depto: cliente?.depto || '',
      codigo_postal: cliente?.codigo_postal || '',
      activo: cliente?.activo ?? true,
      isNew: !cliente,
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      setError(null);
      try {
        // Construir 'direccion' desde campos estructurados
        const linea = [values.calle, values.numero].filter(Boolean).join(' ').trim();
        const pisoDepto = [values.piso ? `Piso ${values.piso}` : '', values.depto ? `Depto ${values.depto}` : '']
          .filter(Boolean)
          .join(' ');
        const direccionCompuesta = [linea, pisoDepto].filter(Boolean).join(', ');

        const payload: CreateClienteDto | UpdateClienteDto = {
          razon_social: values.razon_social || undefined,
          id_tipo_documento: Number(values.id_tipo_documento),
          numero_documento: values.numero_documento,
          nombres: values.nombres || undefined,
          apellidos: values.apellidos || undefined,
          correo: values.correo || undefined,
          telefono: values.telefono || undefined,
          cuit_cuil: values.cuit_cuil || undefined,
          condicion_iva: (values as any).condicion_iva || undefined,
          tipo_domicilio: (values as any).tipo_domicilio || undefined,
          id_pais: Number(values.id_pais),
          id_provincia: Number(values.id_provincia),
          id_localidad: Number(values.id_localidad),
          id_barrio: values.id_barrio ? Number(values.id_barrio) : undefined,
          barrio_texto: (values as any).barrio_texto || undefined,
          direccion: direccionCompuesta || undefined,
          calle: values.calle || undefined,
          numero: values.numero || undefined,
          piso: values.piso || undefined,
          depto: values.depto || undefined,
          codigo_postal: values.codigo_postal || undefined,
          activo: values.activo,
          limite_credito: cliente?.limite_credito ?? 0,
        } as any;

        if (cliente && cliente.id) {
          await clienteService.update(cliente.id, payload as UpdateClienteDto);
        } else {
          await clienteService.create(payload as CreateClienteDto);
        }
        onClose(true);
      } catch (e: any) {
        console.error(e);
        setError(e?.message || 'Ocurrió un error al guardar el cliente');
      }
    },
  });

  // Cargar catálogos al abrir
  useEffect(() => {
    if (!open) return;
    (async () => {
      try {
        const [paises, tipos] = await Promise.all([
          catalogoService.getPaises(),
          catalogoService.getTiposDocumento(),
        ]);

        // Tipo Doc fijo: DNI, LE, LC, PAS (DNI por defecto)
        const deseados = ['DNI', 'LE', 'LC', 'PAS'];
        let listaTipos: TipoDocumento[] = [];
        if (tipos && tipos.length) {
          const filtrados = (tipos as any[]).filter((td: any) =>
            deseados.includes(((td.abreviatura || td.nombre || '') as string).toUpperCase())
          );
          if (filtrados.length) listaTipos = filtrados as TipoDocumento[];
        }
        if (!listaTipos.length) {
          listaTipos = [
            { id: 1, nombre: 'Documento Nacional de Identidad', abreviatura: 'DNI' } as any,
            { id: 2, nombre: 'Libreta de Enrolamiento', abreviatura: 'LE' } as any,
            { id: 3, nombre: 'Libreta Cívica', abreviatura: 'LC' } as any,
            { id: 4, nombre: 'Pasaporte', abreviatura: 'PAS' } as any,
          ];
        }
        setTiposDocumento(listaTipos);
        if (!cliente) {
          const dni = listaTipos.find(
            (x) => ((x.abreviatura || x.nombre || '') as string).toUpperCase() === 'DNI'
          );
          formik.setFieldValue('id_tipo_documento', dni ? dni.id : listaTipos[0].id);
        }

        // País/Provincia por defecto
        const argentina = paises.find((p) => (p.nombre || '').toLowerCase() === 'argentina');
        if (argentina && !cliente) {
          formik.setFieldValue('id_pais', argentina.id);
        }

        // Provincias (de Argentina si está disponible)
        setLoadingProvincia(true);
  let provs = await catalogoService.getProvincias(argentina?.id, undefined);
        setProvincias(provs);
        setLoadingProvincia(false);

        // Tucumán por defecto en alta nueva
        if (!cliente && provs.length) {
          const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
          let tuc = provs.find((p) => normalize(p.nombre).includes('tucuman'));
          if (!tuc) {
            // intento secundario por nombre
            const provsByName = await catalogoService.getProvincias(argentina?.id, 'tucuman');
            if (provsByName?.length) {
              // merge manteniedo lista completa para que el autocomplete muestre todas
              const ids = new Set(provs.map(p => p.id));
              for (const p of provsByName) if (!ids.has(p.id)) provs.push(p);
              setProvincias([...provs]);
              tuc = provsByName.find((p) => normalize(p.nombre).includes('tucuman')) || provsByName[0];
            }
          }
          if (tuc) {
            formik.setFieldValue('id_provincia', tuc.id);
            setLoadingLocalidad(true);
            const locs = await catalogoService.getLocalidades(tuc.id);
            setLocalidades(locs);
            setLoadingLocalidad(false);
          }
        }

        // Si estamos editando, cargar localidades de la provincia existente
        if (cliente && cliente.id_provincia) {
          setLoadingLocalidad(true);
          const locs = await catalogoService.getLocalidades(cliente.id_provincia);
          setLocalidades(locs);
          setLoadingLocalidad(false);
        }
      } catch (e) {
        // Fallback: al menos tipos de documento fijos y buscar Tucumán por nombre
        const fallbackTipos = [
          { id: 1, nombre: 'Documento Nacional de Identidad', abreviatura: 'DNI' },
          { id: 2, nombre: 'Libreta de Enrolamiento', abreviatura: 'LE' },
          { id: 3, nombre: 'Libreta Cívica', abreviatura: 'LC' },
          { id: 4, nombre: 'Pasaporte', abreviatura: 'PAS' },
        ] as any as TipoDocumento[];
        setTiposDocumento(fallbackTipos);
        if (!cliente) formik.setFieldValue('id_tipo_documento', fallbackTipos[0].id);

        try {
          setLoadingProvincia(true);
          const provs = await catalogoService.getProvincias(undefined, 'tucuman');
          setProvincias(provs);
          setLoadingProvincia(false);
          if (!cliente && provs.length) {
            const tuc = provs[0];
            formik.setFieldValue('id_provincia', tuc.id);
            setLoadingLocalidad(true);
            const locs = await catalogoService.getLocalidades(tuc.id);
            setLocalidades(locs);
            setLoadingLocalidad(false);
          }
        } catch {}
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Cuando cambia la provincia, cargar localidades
  useEffect(() => {
    const idProv = Number(formik.values.id_provincia);
    if (!idProv) {
      setLocalidades([]);
      return;
    }
    let active = true;
    (async () => {
      setLoadingLocalidad(true);
      try {
        const data = await catalogoService.getLocalidades(idProv);
        if (active) setLocalidades(data);
      } finally {
        if (active) setLoadingLocalidad(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.values.id_provincia]);

  // Cargar barrios cuando cambia la localidad
  useEffect(() => {
    const idLoc = Number(formik.values.id_localidad);
    if (!idLoc) {
      setBarrios([]);
      return;
    }
    let active = true;
    (async () => {
      setLoadingBarrio(true);
      try {
        const data = await catalogoService.getBarrios(idLoc);
        if (active) setBarrios(data);
      } finally {
        if (active) setLoadingBarrio(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formik.values.id_localidad]);

  const handleCuitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCuit(e.target.value);
    formik.setFieldValue('cuit_cuil', formatted);
  };

  const handleClose = () => {
    formik.resetForm();
    setError(null);
    onClose(false);
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>{cliente ? 'Editar Cliente' : 'Nuevo Cliente'}</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Alert severity="info" sx={{ mb: 2 }}>
          Los campos marcados con * son obligatorios para dar de alta un cliente.
        </Alert>
        <Box component="form" onSubmit={formik.handleSubmit} sx={{ mt: 1 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Razón Social"
                name="razon_social"
                value={formik.values.razon_social}
                onChange={formik.handleChange}
                error={formik.touched.razon_social && Boolean(formik.errors.razon_social)}
                helperText={formik.touched.razon_social && formik.errors.razon_social}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth error={formik.touched.id_tipo_documento && Boolean(formik.errors.id_tipo_documento)} required>
                <InputLabel id="tdoc-label">Tipo Doc.</InputLabel>
                <Select
                  labelId="tdoc-label"
                  name="id_tipo_documento"
                  value={formik.values.id_tipo_documento}
                  label="Tipo Doc."
                  onChange={formik.handleChange}
                >
                  {tiposDocumento.map(td => (
                    <MenuItem key={td.id} value={td.id}>{td.abreviatura || td.nombre}</MenuItem>
                  ))}
                </Select>
                {formik.touched.id_tipo_documento && formik.errors.id_tipo_documento && (
                  <FormHelperText>{formik.errors.id_tipo_documento}</FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="N° Documento"
                name="numero_documento"
                value={formik.values.numero_documento}
                onChange={formik.handleChange}
                error={formik.touched.numero_documento && Boolean(formik.errors.numero_documento)}
                helperText={formik.touched.numero_documento && formik.errors.numero_documento}
                required
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Nombres"
                name="nombres"
                value={formik.values.nombres}
                onChange={formik.handleChange}
                error={formik.touched.nombres && Boolean(formik.errors.nombres)}
                helperText={formik.touched.nombres && formik.errors.nombres}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Apellidos"
                name="apellidos"
                value={formik.values.apellidos}
                onChange={formik.handleChange}
                error={formik.touched.apellidos && Boolean(formik.errors.apellidos)}
                helperText={formik.touched.apellidos && formik.errors.apellidos}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Correo"
                name="correo"
                type="email"
                value={formik.values.correo}
                onChange={formik.handleChange}
                error={formik.touched.correo && Boolean(formik.errors.correo)}
                helperText={formik.touched.correo && formik.errors.correo}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Teléfono"
                name="telefono"
                value={formik.values.telefono}
                onChange={formik.handleChange}
                error={formik.touched.telefono && Boolean(formik.errors.telefono)}
                helperText={formik.touched.telefono && formik.errors.telefono}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="CUIT/CUIL"
                name="cuit_cuil"
                value={formik.values.cuit_cuil}
                onChange={handleCuitChange}
                placeholder="XX-XXXXXXXX-X"
                error={formik.touched.cuit_cuil && Boolean(formik.errors.cuit_cuil)}
                helperText={(formik.touched.cuit_cuil && formik.errors.cuit_cuil) || 'Formato: XX-XXXXXXXX-X'}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                select
                label="Condición frente al IVA"
                name="condicion_iva"
                value={(formik.values as any).condicion_iva || ''}
                onChange={formik.handleChange}
              >
                <MenuItem value="">Sin especificar</MenuItem>
                <MenuItem value="Responsable Inscripto">Responsable Inscripto</MenuItem>
                <MenuItem value="Monotributista">Monotributista</MenuItem>
                <MenuItem value="Exento">Exento</MenuItem>
                <MenuItem value="Consumidor Final">Consumidor Final</MenuItem>
                <MenuItem value="No Responsable">No Responsable</MenuItem>
              </TextField>
            </Grid>

            {/* Provincia / Localidad / Barrio */}
            <Grid item xs={12} md={4}>
              <Autocomplete
                options={provincias}
                getOptionLabel={(o) => (o?.nombre) || ''}
                filterOptions={provinciaFilter}
                value={provincias.find(p => p.id === Number(formik.values.id_provincia)) || null}
                onChange={(_, val) => {
                  formik.setFieldValue('id_provincia', val?.id || '');
                  // Reset dependientes
                  formik.setFieldValue('id_localidad', '');
                  formik.setFieldValue('id_barrio', '');
                }}
                 // onInputChange={(_e, q) => setProvinciaInput(q)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Provincia"
                    required
                    error={formik.touched.id_provincia && Boolean(formik.errors.id_provincia)}
                    helperText={formik.touched.id_provincia && (formik.errors.id_provincia as any)}
                    InputProps={{ ...params.InputProps, endAdornment: (<>{loadingProvincia ? <CircularProgress color="inherit" size={16} /> : null}{params.InputProps.endAdornment}</>) }}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Autocomplete
                options={localidades}
                getOptionLabel={(o) => (o?.nombre) || ''}
                filterOptions={localidadFilter}
                value={localidades.find(p => p.id === Number(formik.values.id_localidad)) || null}
                onChange={(_, val) => {
                  formik.setFieldValue('id_localidad', val?.id || '');
                  // Reset dependiente
                  formik.setFieldValue('id_barrio', '');
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Localidad"
                    required
                    error={formik.touched.id_localidad && Boolean(formik.errors.id_localidad)}
                    helperText={formik.touched.id_localidad && (formik.errors.id_localidad as any)}
                    InputProps={{ ...params.InputProps, endAdornment: (<>{loadingLocalidad ? <CircularProgress color="inherit" size={16} /> : null}{params.InputProps.endAdornment}</>) }}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Autocomplete
                options={barrios}
                getOptionLabel={(o) => (o?.nombre) || ''}
                filterOptions={barrioFilter}
                value={barrios.find(b => b.id === Number(formik.values.id_barrio)) || null}
                onChange={(_, val) => {
                  formik.setFieldValue('id_barrio', val?.id || '');
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Barrio"
                    error={formik.touched.id_barrio && Boolean(formik.errors.id_barrio)}
                    helperText={formik.touched.id_barrio && (formik.errors.id_barrio as any)}
                    InputProps={{ ...params.InputProps, endAdornment: (<>{loadingBarrio ? <CircularProgress color="inherit" size={16} /> : null}{params.InputProps.endAdornment}</>) }}
                  />
                )}
              />
            </Grid>

            {/* Quitamos Domicilio libre y agregamos Tipo de domicilio */}
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel id="tipo-domicilio-label">Tipo de domicilio</InputLabel>
                <Select labelId="tipo-domicilio-label" name="tipo_domicilio" label="Tipo de domicilio" value={(formik.values as any).tipo_domicilio} onChange={formik.handleChange}>
                  <MenuItem value="personal">Personal</MenuItem>
                  <MenuItem value="comercial">Comercial</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Calle" name="calle" value={formik.values.calle} onChange={formik.handleChange} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Número" name="numero" value={formik.values.numero} onChange={formik.handleChange} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Piso" name="piso" value={formik.values.piso} onChange={formik.handleChange} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Depto" name="depto" value={formik.values.depto} onChange={formik.handleChange} />
                </Grid>
                {/* Removed entre_calles and referencia */}
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Código postal" name="codigo_postal" value={formik.values.codigo_postal} onChange={formik.handleChange} />
                </Grid>
                {/* Removed latitud and longitud */}
              </Grid>
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={<Switch name="activo" checked={formik.values.activo} onChange={formik.handleChange} />}
                label={<Typography variant="body2">Cliente activo</Typography>}
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancelar</Button>
        <Button variant="contained" onClick={() => formik.handleSubmit()} disabled={formik.isSubmitting}>
          {cliente ? 'Actualizar' : 'Crear'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ClienteFormDialog;
