import { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, FormHelperText, CircularProgress } from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Barrio, Localidad } from '../types';
import { barrioService } from '../services/barrioService';
import { catalogoService } from '../services/catalogoService';

interface Props { open: boolean; onClose: (updated?: boolean) => void; barrio?: Barrio | null }

const schema = Yup.object({ nombre: Yup.string().required().max(100), id_localidad: Yup.number().required(), observaciones: Yup.string().optional() });

export default function BarrioFormDialog({ open, onClose, barrio }: Props) {
  const [localidades, setLocalidades] = useState<Localidad[]>([]);
  const [locInput, setLocInput] = useState('');
  const [loadingLoc, setLoadingLoc] = useState(false);
  const formik = useFormik({
    initialValues: { nombre: barrio?.nombre || '', id_localidad: barrio?.id_localidad || '', observaciones: (barrio as any)?.observaciones || '' },
    validationSchema: schema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      const payload = { nombre: values.nombre, id_localidad: Number(values.id_localidad), observaciones: values.observaciones || undefined } as any;
      if (barrio) await barrioService.update(barrio.id, payload); else await barrioService.create(payload);
      onClose(true);
    }
  });
  useEffect(() => { if (!open) return; let active = true; const t = setTimeout(async () => { setLoadingLoc(true); try { const data = await catalogoService.getLocalidades(undefined, locInput || undefined); if (active) setLocalidades(data); } finally { if (active) setLoadingLoc(false); } }, 200); return () => { active = false; clearTimeout(t); }; }, [open, locInput]);
  return (
    <Dialog open={open} onClose={() => onClose()} maxWidth="sm" fullWidth>
      <DialogTitle>{barrio ? 'Editar Barrio' : 'Nuevo Barrio'}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField fullWidth label="Nombre" name="nombre" value={formik.values.nombre} onChange={formik.handleChange} error={formik.touched.nombre && Boolean(formik.errors.nombre)} helperText={formik.touched.nombre && formik.errors.nombre} required />
          </Grid>
          <Grid item xs={12}>
            <Autocomplete options={localidades} getOptionLabel={(o)=>o.nombre} value={localidades.find(p=>p.id===Number(formik.values.id_localidad))||null} onChange={(_,v)=>formik.setFieldValue('id_localidad', v?.id||'')} onInputChange={(_,q)=>setLocInput(q)} renderInput={(params)=>(<TextField {...params} label="Localidad *" placeholder="Buscar..." InputProps={{...params.InputProps, endAdornment:(<>{loadingLoc ? <CircularProgress size={16} />:null}{params.InputProps.endAdornment}</>)}} />)} />
            {formik.touched.id_localidad && formik.errors.id_localidad && (<FormHelperText error>{String(formik.errors.id_localidad)}</FormHelperText>)}
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Observaciones" name="observaciones" value={formik.values.observaciones} onChange={formik.handleChange} />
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
