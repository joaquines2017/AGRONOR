import { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, TextField } from '@mui/material';
import { proveedorService, ProveedorDTO } from '../services/proveedorService';

export default function ProveedorFormDialog({ open, onClose, proveedor }: { open: boolean; onClose: (ok?: boolean)=>void; proveedor: ProveedorDTO|null }){
  const isEdit = !!proveedor;
  const [form, setForm] = useState<Partial<ProveedorDTO>>({ razon_social:'', cuit:'', contacto:'', correo:'', telefono:'', direccion:'' });
  useEffect(()=>{ if (proveedor) setForm(proveedor); else setForm({ razon_social:'', cuit:'', contacto:'', correo:'', telefono:'', direccion:'' }); },[proveedor]);
  const handle = (k: keyof ProveedorDTO)=> (e:any)=> setForm(prev=> ({ ...prev, [k]: e.target.value }));
  const save = async()=>{
    if(!form.razon_social) return;
    const cuit = (form.cuit||'').trim();
    if (cuit && !/^\d{2}-?\d{8}-?\d$/.test(cuit)) { alert('CUIT inválido (esperado XX-XXXXXXXX-X)'); return; }
    const email = (form.correo||'').trim();
    if (email && !/.+@.+\..+/.test(email)) { alert('Correo inválido'); return; }
    if(isEdit && proveedor) await proveedorService.update(proveedor.id, form); else await proveedorService.create(form); onClose(true);
  };
  return (
    <Dialog open={open} onClose={()=>onClose()} maxWidth="sm" fullWidth>
      <DialogTitle>{isEdit? 'Editar proveedor':'Nuevo proveedor'}</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2}>
          <Grid item xs={12}><TextField label="Razón social" value={form.razon_social||''} onChange={handle('razon_social')} fullWidth size="small" required /></Grid>
          <Grid item xs={12} sm={6}><TextField label="CUIT" value={form.cuit||''} onChange={handle('cuit')} fullWidth size="small" /></Grid>
          <Grid item xs={12} sm={6}><TextField label="Contacto" value={form.contacto||''} onChange={handle('contacto')} fullWidth size="small" /></Grid>
          <Grid item xs={12} sm={6}><TextField label="Correo" value={form.correo||''} onChange={handle('correo')} fullWidth size="small" /></Grid>
          <Grid item xs={12} sm={6}><TextField label="Teléfono" value={form.telefono||''} onChange={handle('telefono')} fullWidth size="small" /></Grid>
          <Grid item xs={12}><TextField label="Dirección" value={form.direccion||''} onChange={handle('direccion')} fullWidth size="small" /></Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={()=>onClose()}>Cancelar</Button>
        <Button onClick={save} variant="contained" disabled={!form.razon_social}>Guardar</Button>
      </DialogActions>
    </Dialog>
  );
}
