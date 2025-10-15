import { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, FormHelperText, CircularProgress } from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Localidad, Provincia } from '../types';
import { localidadService } from '../services/localidadService';
import { catalogoService } from '../services/catalogoService';

interface Props { open: boolean; onClose: (updated?: boolean) => void; localidad?: Localidad | null }

const schema = Yup.object({ nombre: Yup.string().required().max(100), id_provincia: Yup.number().required(), codigo_postal: Yup.string().max(10).optional() });

export default function LocalidadFormDialog({ open, onClose, localidad }: Props) {
  const [provincias, setProvincias] = useState<Provincia[]>([]);
  const [provInput, setProvInput] = useState('');
  const [loadingProv, setLoadingProv] = useState(false);
  const formik = useFormik({
    initialValues: { nombre: localidad?.nombre || '', id_provincia: localidad?.id_provincia || '', codigo_postal: (localidad as any)?.codigo_postal || '' },
    validationSchema: schema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      const payload = { nombre: values.nombre, id_provincia: Number(values.id_provincia), codigo_postal: values.codigo_postal || undefined } as any;
      if (localidad) await localidadService.update(localidad.id, payload); else await localidadService.create(payload);
      onClose(true);
    }
  });
  useEffect(() => { if (!open) return; let active = true; const t = setTimeout(async () => { setLoadingProv(true); try { const data = await catalogoService.getProvincias(undefined, provInput || undefined); if (active) setProvincias(data); } finally { if (active) setLoadingProv(false); } }, 200); return () => { active = false; clearTimeout(t); }; }, [open, provInput]);
  return (
    <Dialog open={open} onClose={() => onClose()} maxWidth="sm" fullWidth>
      <DialogTitle>{localidad ? 'Editar Localidad' : 'Nueva Localidad'}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField fullWidth label="Nombre" name="nombre" value={formik.values.nombre} onChange={formik.handleChange} error={formik.touched.nombre && Boolean(formik.errors.nombre)} helperText={formik.touched.nombre && formik.errors.nombre} required />
          </Grid>
          <Grid item xs={12}>
            <Autocomplete options={provincias} getOptionLabel={(o)=>o.nombre} value={provincias.find(p=>p.id===Number(formik.values.id_provincia))||null} onChange={(_,v)=>formik.setFieldValue('id_provincia', v?.id||'')} onInputChange={(_,q)=>setProvInput(q)} renderInput={(params)=>(<TextField {...params} label="Provincia *" placeholder="Buscar..." InputProps={{...params.InputProps, endAdornment:(<>{loadingProv ? <CircularProgress size={16} />:null}{params.InputProps.endAdornment}</>)}} />)} />
            {formik.touched.id_provincia && formik.errors.id_provincia && (<FormHelperText error>{String(formik.errors.id_provincia)}</FormHelperText>)}
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Código Postal" name="codigo_postal" value={formik.values.codigo_postal} onChange={formik.handleChange} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={()=>onClose()}>Cancelar</Button>
        <Button variant="contained" onClick={()=>formik.handleSubmit()}>Guardar</Button>
      </DialogActions>
    </Dialog>
  );
}
