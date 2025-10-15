import { useEffect, useMemo, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, TextField, IconButton, Tooltip, Box, Typography, MenuItem, Paper, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { CreatePedidoDto, Pedido, UpdatePedidoDto } from '../types';
import { clienteService } from '../../clientes/services/clienteService';
import { Cliente } from '../../clientes/types';
import { productoService, ProductoDTO } from '../../productos/services/productoService';

interface Props {
  open: boolean;
  onClose: () => void;
  pedido?: Pedido | null;
  onSaved: (id: number) => void;
  save: (dto: CreatePedidoDto | UpdatePedidoDto, id?: number) => Promise<Pedido>;
}

const PedidoFormDialog = ({ open, onClose, pedido, onSaved, save }: Props) => {
  const isEdit = Boolean(pedido?.id);
  const [fecha, setFecha] = useState<string>(() => new Date().toISOString().slice(0,10));
  const [idCliente, setIdCliente] = useState<number | ''>('');
  const [estado, setEstado] = useState<string>('borrador');
  const [notas, setNotas] = useState<string>('');
  const [items, setItems] = useState<Array<{ id_producto: number | ''; cantidad: number | ''; precio_unitario: number | ''; iva_porcentaje: number | '' }>>([
    { id_producto: '', cantidad: 1, precio_unitario: '', iva_porcentaje: 21 }
  ]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [productos, setProductos] = useState<ProductoDTO[]>([]);
  const [saving, setSaving] = useState(false);
  const [descuentoTipo, setDescuentoTipo] = useState<'porcentaje' | 'monto'>('porcentaje');
  const [descuentoValor, setDescuentoValor] = useState<number | ''>('');
  const formatMoney = (n:number)=> new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  const filterProductos = createFilterOptions<ProductoDTO>({
    stringify: (option) => `${option.codigo ?? ''} ${option.nombre ?? ''} ${option.descripcion ?? ''}`.toLowerCase(),
    trim: true,
  });

  useEffect(()=>{
    if (open){
      (async()=>{
        try {
          const [cls, prods] = await Promise.all([
            clienteService.getAll(),
            productoService.list(),
          ]);
          setClientes(cls);
          setProductos(prods);
        } catch {}
      })();
      if (pedido){
        setFecha(pedido.fecha);
        setIdCliente(pedido.id_cliente);
        setEstado(pedido.estado || 'borrador');
        setNotas(pedido.notas || '');
        const its = (pedido.items || []).map(it=>({
          id_producto: it.id_producto,
          cantidad: Number(it.cantidad),
          precio_unitario: Number(it.precio_unitario),
          iva_porcentaje: Number((it as any).iva_porcentaje ?? 21)
        }));
        if (its.length){ setItems(its as any); }
      } else {
        setFecha(new Date().toISOString().slice(0,10));
        setIdCliente('');
        setEstado('borrador');
        setNotas('');
        setItems([{ id_producto: '', cantidad: 1, precio_unitario: '', iva_porcentaje: 21 }]);
      }
    }
  },[open, pedido]);

  const totales = useMemo(()=>{
    const subtotalSinIVA = items.reduce((acc, it)=>{
      const cant = Number(it.cantidad||0);
      const precio = Number(it.precio_unitario||0);
      const base = isFinite(cant*precio) ? cant*precio : 0;
      return acc + base;
    },0);
    const ivaMonto = items.reduce((acc, it)=>{
      const cant = Number(it.cantidad||0);
      const precio = Number(it.precio_unitario||0);
      const iva = Number(it.iva_porcentaje||0);
      const base = isFinite(cant*precio) ? cant*precio : 0;
      const ivaCalc = base * (isFinite(iva) ? iva/100 : 0);
      return acc + ivaCalc;
    },0);
    const sumConIVA = subtotalSinIVA + ivaMonto;
    const desc = descuentoTipo === 'porcentaje'
      ? sumConIVA * ((Number(descuentoValor)||0)/100)
      : (Number(descuentoValor)||0);
    const total = Math.max(0, sumConIVA - (isFinite(desc)? desc : 0));
    return { subtotalSinIVA, ivaMonto, sumConIVA, descuento: isFinite(desc)? desc : 0, total };
  },[items, descuentoTipo, descuentoValor]);

  const canSave = useMemo(()=>{
    if (!fecha || !idCliente) return false;
    const validItems = items.filter(i=> Number(i.cantidad)>0 && Number(i.precio_unitario)>0 && Number(i.id_producto)>0);
    return validItems.length>0;
  },[fecha, idCliente, items]);

  const handleAddItem = ()=> setItems(prev=>[...prev, { id_producto:'', cantidad:1, precio_unitario:'', iva_porcentaje: 21 }]);
  const handleRemoveItem = (idx:number)=> setItems(prev=> prev.filter((_,i)=> i!==idx));
  const handleChangeItem = (idx:number, patch: Partial<{ id_producto: number | ''; cantidad: number | ''; precio_unitario: number | ''; iva_porcentaje: number | '' }>)=>{
    setItems(prev=> prev.map((it,i)=> i===idx? { ...it, ...patch }: it));
  };

  const handleSave = async()=>{
    if (!canSave) return;
    setSaving(true);
    try{
      const payload = {
        fecha,
        id_cliente: Number(idCliente),
        notas: notas?.trim()|| undefined,
        items: items.filter(i=> Number(i.cantidad)>0 && Number(i.precio_unitario)>0 && Number(i.id_producto)>0).map(i=>({ id_producto: Number(i.id_producto), cantidad: Number(i.cantidad), precio_unitario: Number(i.precio_unitario) })),
        estado
      } as CreatePedidoDto;
      const res = await save(payload, pedido?.id);
      onSaved(res.id);
      onClose();
    } catch(e){
      // TODO: toast error
    } finally{
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth PaperProps={{ sx: { width: '95vw' } }}>
      <DialogTitle>{isEdit? 'Editar pedido' : 'Nuevo pedido'}</DialogTitle>
      <DialogContent dividers sx={{
        '& .MuiFormLabel-root': { fontSize: '0.85rem' },
        '& .MuiInputBase-input': { fontSize: '0.85rem' },
        '& .MuiTableCell-root': { py: 0.75, fontSize: '0.85rem' },
      }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={3}>
            <TextField label="Fecha" type="date" size="small" fullWidth value={fecha} onChange={e=>setFecha(e.target.value)} InputLabelProps={{ shrink: true }} />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField label="Estado" select size="small" fullWidth value={estado} onChange={e=>setEstado(e.target.value)}>
              {['borrador','confirmado','preparacion','entregado','cerrado','cancelado'].map(x=> (
                <MenuItem key={x} value={x}>{x}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField label="Cliente" select size="small" fullWidth value={idCliente} onChange={e=> setIdCliente(Number(e.target.value))}>
              <MenuItem value="" disabled>Seleccione cliente</MenuItem>
              {clientes.map(c=> (
                <MenuItem key={c.id} value={c.id}>{c.razon_social || `${c.nombres??''} ${c.apellidos??''}`.trim()} — {c.numero_documento}</MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12}>
            <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
              <Box sx={{ p:1.5, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <Typography variant="subtitle1" sx={{ fontWeight:700 }}>Ítems</Typography>
                <Tooltip title="Agregar ítem"><span><IconButton color="primary" size="small" onClick={handleAddItem}><AddIcon fontSize="small" /></IconButton></span></Tooltip>
              </Box>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700 }}>Producto</TableCell>
                    <TableCell sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700 }}>Cantidad</TableCell>
                    <TableCell sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700 }}>Precio</TableCell>
                    <TableCell sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700 }}>IVA (%)</TableCell>
                    <TableCell align="right" sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700 }}>Subtotal (s/IVA)</TableCell>
                    <TableCell align="right" sx={{ bgcolor:'primary.main', color:'#fff', fontWeight:700, width:48 }}>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {items.map((it, idx)=>{
                    const subtotalBase = Number(it.cantidad||0) * Number(it.precio_unitario||0);
                    const subtotal = subtotalBase; // mostrar sin IVA
                    return (
                      <TableRow key={idx}>
                        <TableCell sx={{ width: '55%' }}>
                          <Autocomplete
                            size="small"
                            options={productos}
                            filterOptions={filterProductos}
                            getOptionLabel={(p)=> `${p.codigo ?? ''} — ${p.nombre ?? ''}`.trim()}
                            isOptionEqualToValue={(o,v)=> o.id === v.id}
                            value={productos.find(p=> p.id === Number(it.id_producto)) ?? null}
                            onChange={(_, value)=>{
                              const idp = value?.id ?? '' as any;
                              const precio = value ? value.precio_venta : '';
                              handleChangeItem(idx, { id_producto: idp, precio_unitario: precio });
                            }}
                            renderInput={(params)=> (
                              <TextField {...params} label="Producto" placeholder="Buscar por código, nombre o descripción" />
                            )}
                          />
                        </TableCell>
                        <TableCell sx={{ width: 120 }}>
                          <TextField type="number" size="small" fullWidth value={it.cantidad} onChange={e=> handleChangeItem(idx, { cantidad: Number(e.target.value) })} inputProps={{ min: 0, step: 1 }} />
                        </TableCell>
                        <TableCell sx={{ width: 160 }}>
                          <TextField type="number" size="small" fullWidth value={it.precio_unitario} onChange={e=> handleChangeItem(idx, { precio_unitario: Number(e.target.value) })} inputProps={{ min: 0, step: 0.01 }} />
                        </TableCell>
                        <TableCell sx={{ width: 100 }}>
                          <TextField type="number" size="small" fullWidth value={it.iva_porcentaje} onChange={e=> handleChangeItem(idx, { iva_porcentaje: Number(e.target.value) })} inputProps={{ min: 0, step: 0.1 }} placeholder="21.0" />
                        </TableCell>
                        <TableCell align="right" sx={{ width: 140 }}>{isFinite(subtotal) ? `$ ${formatMoney(subtotal)}` : '$ 0,00'}</TableCell>
                        <TableCell align="right">
                          <IconButton size="small" color="error" onClick={()=> handleRemoveItem(idx)}><DeleteIcon fontSize="small" /></IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={4} md={3}>
            <TextField label="Tipo de descuento" select size="small" fullWidth value={descuentoTipo} onChange={e=> setDescuentoTipo(e.target.value as any)}>
              <MenuItem value="porcentaje">Porcentaje (%)</MenuItem>
              <MenuItem value="monto">Monto (AR$)</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4} md={3}>
            <TextField label={descuentoTipo==='porcentaje' ? 'Descuento (%)' : 'Descuento (AR$)'} type="number" size="small" fullWidth value={descuentoValor} onChange={e=> setDescuentoValor(Number(e.target.value))} inputProps={{ min: 0, step: descuentoTipo==='porcentaje'? 0.1 : 0.01 }} />
          </Grid>

          <Grid item xs={12}>
            <TextField label="Notas" size="small" fullWidth multiline minRows={2} value={notas} onChange={e=> setNotas(e.target.value)} />
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ display:'flex', justifyContent:'flex-end', gap: 2 }}>
              <Box sx={{ textAlign:'right' }}>
                <Typography variant="body2">Subtotal s/IVA: $ {formatMoney(totales.subtotalSinIVA)}</Typography>
                <Typography variant="body2">IVA: {formatMoney(totales.ivaMonto)}</Typography>
                <Typography variant="body2">Descuento: -{formatMoney(totales.descuento)}</Typography>
                <Typography variant="subtitle1" sx={{ fontWeight:700 }}>Total: $ {formatMoney(totales.total)}</Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>Cancelar</Button>
        <Button variant="contained" onClick={handleSave} disabled={!canSave || saving}>{isEdit? 'Guardar cambios' : 'Crear'}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default PedidoFormDialog;
