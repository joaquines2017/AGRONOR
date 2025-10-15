import { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, TextField, MenuItem, Box, Avatar, IconButton, Tooltip, InputAdornment, Alert, Typography, Divider } from '@mui/material';
import { productoService, ProductoDTO } from '../services/productoService';
import { catalogoProductoService, Marca, Categoria, UnidadMedida } from '../services/catalogoProductoService';
import { Upload as UploadIcon, Delete as DeleteIcon, ArrowBack as ArrowBackIcon, ArrowForward as ArrowForwardIcon, Star as StarIcon, StarBorder as StarBorderIcon } from '@mui/icons-material';

export default function ProductoFormDialog({ open, onClose, producto }: { open: boolean; onClose: (ok?: boolean)=>void; producto: ProductoDTO|null }){
  const isEdit = !!producto;
  const [form, setForm] = useState<Partial<ProductoDTO>>({
    codigo: '', nombre: '', descripcion: '', id_marca: 0, id_categoria: 0, id_unidad_medida: 0,
    modelo: '', precio_costo: 0, precio_venta: 0, url_imagen: ''
  });
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [unidades, setUnidades] = useState<UnidadMedida[]>([]);
  const [subiendo, setSubiendo] = useState(false);
  const [codigoPreview, setCodigoPreview] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imagenes, setImagenes] = useState<{ id:number; url:string; orden:number }[]>([]);
  const [imgVer, setImgVer] = useState(0);

  const sanitizePayload = (input: Partial<ProductoDTO>): Partial<ProductoDTO> => {
    const src: any = { ...input };
    // Eliminar campos no permitidos por el DTO
    delete src.imagenes; // se gestionan por endpoints propios
    delete src.marca;
    delete src.categoria;
    delete src.unidad_medida;
    delete src.activo;
    delete src.id; // id va en la ruta
    delete src.stock; // stock se gestiona en movimientos
    delete src.stock_minimo;
    // Quitar strings vacíos en campos opcionales
    ['url_imagen','descripcion','modelo','codigo'].forEach((k)=>{
      if (src[k] === '') delete src[k];
    });
    // Evitar enviar ids en 0
    if (src.id_marca === 0) delete src.id_marca;
    if (src.id_categoria === 0) delete src.id_categoria;
    if (src.id_unidad_medida === 0) delete src.id_unidad_medida;
    return src;
  };

  useEffect(()=>{
    if (producto) {
      const { stock, stock_minimo, ...rest } = producto; // el stock se gestiona en Movimientos
      setForm({ ...rest });
      // cargar imágenes del carrusel en edición
      (async()=>{
  try{ const imgs = await productoService.listImages(producto.id); setImagenes(imgs||[]); setImgVer(v=>v+1);} catch {}
      })();
    } else {
      setForm({ codigo:'', nombre:'', descripcion:'', id_marca:0, id_categoria:0, id_unidad_medida:0, modelo:'', precio_costo:0, precio_venta:0, url_imagen:'' });
      setImagenes([]);
    }
  },[producto]);

  useEffect(()=>{ (async()=>{
    const [m,c,u] = await Promise.all([
      catalogoProductoService.marcas(),
      catalogoProductoService.categorias(),
      catalogoProductoService.unidadesMedida(),
    ]);
    setMarcas(m); setCategorias(c); setUnidades(u);
    // Preseleccionar Unidad por defecto en modo creación
    if (!isEdit) {
      const unidadDefault = u.find(x => x.abreviatura?.toLowerCase() === 'u' || x.nombre?.toLowerCase() === 'unidad');
      if (unidadDefault && (!form.id_unidad_medida || form.id_unidad_medida === 0)) {
        setForm(prev => ({ ...prev, id_unidad_medida: unidadDefault.id }));
      }
    }
  })(); },[]);

  // En modo creación, pedimos al backend el siguiente código para previsualizarlo
  useEffect(()=>{
    let active = true;
    if (!isEdit && open) {
      productoService.nextCode().then(c=>{ if (active) setCodigoPreview(c); }).catch(()=>{ if (active) setCodigoPreview('PRD-000001'); });
    } else {
      setCodigoPreview('');
    }
    return ()=>{ active = false; };
  }, [isEdit, open]);

  const handleChange = (field: keyof ProductoDTO) => (e: any) => {
    const value = ['precio_costo','precio_venta','id_marca','id_categoria','id_unidad_medida'].includes(field as string)
      ? Number(e.target.value)
      : e.target.value;
    setForm(prev=> ({ ...prev, [field]: value }));
  };

  const handleSave = async()=>{
    setErrorMsg(null);
    // Validaciones mínimas en cliente
    const nombreOk = !!form.nombre && form.nombre.trim().length > 0;
    const marcaOk = !!form.id_marca && form.id_marca > 0;
    const categoriaOk = !!form.id_categoria && form.id_categoria > 0;
    const unidadOk = !!form.id_unidad_medida && form.id_unidad_medida > 0;
    const preciosOk = (form.precio_costo ?? 0) >= 0 && (form.precio_venta ?? 0) >= 0;
    if (!nombreOk || !marcaOk || !categoriaOk || !unidadOk || !preciosOk) {
      setErrorMsg('Por favor complete los campos obligatorios (Nombre, Marca, Categoría, Unidad) y verifique los precios.');
      return;
    }
    setSaving(true);
    try{
      const payload = sanitizePayload(form);
      if (isEdit && producto) {
        await productoService.update(producto.id, payload);
      } else {
        await productoService.create(payload);
      }
      onClose(true);
    } catch (e: any) {
      let msg = 'Error al guardar el producto';
      const data = e?.response?.data;
      if (data?.message) msg = data.message;
      else if (Array.isArray(data?.errores) && data.errores.length) {
        const textos = data.errores.flatMap((obj: any) => Object.values(obj || {}));
        if (textos.length) msg = textos.join('\n');
      }
      setErrorMsg(msg);
    } finally{
      setSaving(false);
    }
  };

  const handleUpload = async(file?: File)=>{
    if (!file) return;
    // Previsualización local inmediata
    try {
      const localUrl = URL.createObjectURL(file);
      setPreviewUrl(prev => {
        if (prev) URL.revokeObjectURL(prev);
        return localUrl;
      });
    } catch {}
    // Validar campos obligatorios antes de crear para subir imagen
    const nombreOk = !!form.nombre && form.nombre.trim().length > 0;
    const marcaOk = !!form.id_marca && form.id_marca > 0;
    const categoriaOk = !!form.id_categoria && form.id_categoria > 0;
    const unidadOk = !!form.id_unidad_medida && form.id_unidad_medida > 0;
    if (!isEdit && (!nombreOk || !marcaOk || !categoriaOk || !unidadOk)) {
      setErrorMsg('Complete Nombre, Marca, Categoría y Unidad antes de subir una imagen.');
      return;
    }
    if (!isEdit || !producto) {
      // Necesitamos crear primero para obtener ID
      try{
        setSaving(true);
        const created = await productoService.create(sanitizePayload(form));
        const res = await productoService.uploadImages(created.id, [file]);
        // Establecer principal a la primera subida
        const first = res?.imagenes?.[0];
        if (first) {
          try { await productoService.setMainImage(created.id, first.id); } catch {}
          setForm(prev=> ({ ...prev, url_imagen: first.url }));
        }
        onClose(true);
      } catch (e: any) {
        let msg = 'Error al crear el producto para subir imagen';
        const data = e?.response?.data;
        if (data?.message) msg = data.message;
        else if (Array.isArray(data?.errores) && data.errores.length) {
          const textos = data.errores.flatMap((obj: any) => Object.values(obj || {}));
          if (textos.length) msg = textos.join('\n');
        }
        setErrorMsg(msg);
      } finally{
        setSaving(false);
      }
    } else {
      setSubiendo(true);
      try{
        // Cargar al carrusel y refrescar miniaturas
        await productoService.uploadImages(producto.id, [file]);
        await refreshImages();
      } finally{
        setSubiendo(false);
      }
    }
  };

  const triggerUpload = ()=>{
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = async ()=>{
      const files = Array.from(input.files || []);
      if (files.length === 0) return;
  if (files.length === 1) return handleUpload(files[0]);
      // Múltiples imágenes: crear/asegurar producto y subir todas
      const nombreOk = !!form.nombre && form.nombre.trim().length > 0;
      const marcaOk = !!form.id_marca && form.id_marca > 0;
      const categoriaOk = !!form.id_categoria && form.id_categoria > 0;
      const unidadOk = !!form.id_unidad_medida && form.id_unidad_medida > 0;
      if (!isEdit && (!nombreOk || !marcaOk || !categoriaOk || !unidadOk)) {
        setErrorMsg('Complete Nombre, Marca, Categoría y Unidad antes de subir imágenes.');
        return;
      }
      try {
        setSaving(true);
        let idProducto = producto?.id;
        if (!idProducto) {
          const created = await productoService.create(sanitizePayload(form));
          idProducto = created.id;
        }
        if (!idProducto) throw new Error('No se pudo determinar el ID del producto');
        await productoService.uploadImages(idProducto, files);
        // Establecer preview con la primera imagen
        try { const localUrl = URL.createObjectURL(files[0]); setPreviewUrl(prev=>{ if(prev) URL.revokeObjectURL(prev); return localUrl; }); } catch {}
        setForm(prev=> ({ ...prev }));
        if (isEdit && producto) {
          // refrescar lista de imágenes en edición sin cerrar
          try { const imgs = await productoService.listImages(producto.id); setImagenes(imgs||[]); setImgVer(v=>v+1);} catch {}
        } else {
          onClose(true);
        }
      } catch (e: any) {
        setErrorMsg(e?.response?.data?.message || 'Error al subir imágenes');
      } finally {
        setSaving(false);
      }
    };
    input.click();
  };

  const refreshImages = async ()=>{
    if (!producto?.id) return;
    const imgs = await productoService.listImages(producto.id);
    setImagenes(imgs||[]);
  };

  const deleteImage = async (idImagen: number)=>{
    if (!producto?.id) return;
  await productoService.deleteImage(producto.id, idImagen);
  await refreshImages();
  setImgVer(v=>v+1);
    // Si borramos la principal, backend ya establece la siguiente como principal; sincronizar form
    try {
      const imgs = await productoService.listImages(producto.id);
      const nuevaPrincipal = imgs[0]?.url || null;
      setForm(prev => ({ ...prev, url_imagen: nuevaPrincipal as any }));
    } catch {}
  };
  const setAsMain = async (idImagen: number)=>{
    if (!producto?.id) return;
    await productoService.setMainImage(producto.id, idImagen);
    // sincronizar estado local
    try {
      const imgs = await productoService.listImages(producto.id);
  setImagenes(imgs||[]);
  setImgVer(v=>v+1);
      const img = imgs.find(i=> i.id === idImagen);
      setForm(prev=> ({ ...prev, url_imagen: (img?.url ?? null) as any }));
    } catch {}
  };

  const moveImage = async (index: number, delta: number)=>{
    if (!producto?.id) return;
    const newIndex = index + delta;
    if (newIndex < 0 || newIndex >= imagenes.length) return;
    const arr = [...imagenes];
    const [moved] = arr.splice(index, 1);
    arr.splice(newIndex, 0, moved);
    // normalizar orden por índice
    const ordenes = arr.map((img, idx)=> ({ id: img.id, orden: idx }));
    setImagenes(arr.map((img, idx)=> ({ ...img, orden: idx })));
    await productoService.reorderImages(producto.id, ordenes);
  };

  return (
    <Dialog open={open} onClose={()=>onClose()} maxWidth="md" fullWidth>
      <DialogTitle>{isEdit? 'Editar Producto':'Nuevo Producto'}</DialogTitle>
      <DialogContent dividers>
        {errorMsg && (
          <Box sx={{ mb: 2 }}>
            <Alert severity="error">{errorMsg}</Alert>
          </Box>
        )}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={8}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Código"
                  value={isEdit ? (form.codigo||'') : (codigoPreview || '')}
                  onChange={handleChange('codigo')}
                  fullWidth
                  size="small"
                  disabled={isEdit}
                  placeholder={!isEdit ? 'Se generará automáticamente' : undefined}
                  helperText={isEdit ? 'El código no puede modificarse' : 'Vista previa del código que se asignará al guardar'}
                />
              </Grid>
              <Grid item xs={12} sm={8}>
                <TextField label="Nombre" value={form.nombre||''} onChange={handleChange('nombre')} fullWidth size="small" error={!form.nombre || !form.nombre.trim()} helperText={!form.nombre || !form.nombre.trim() ? 'Requerido' : undefined} />
              </Grid>
              <Grid item xs={12}>
                <TextField label="Descripción" value={form.descripcion||''} onChange={handleChange('descripcion')} fullWidth size="small" multiline minRows={2} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField select label="Marca" value={form.id_marca||0} onChange={handleChange('id_marca')} fullWidth size="small" error={!form.id_marca} helperText={!form.id_marca ? 'Seleccione una marca' : undefined}>
                  <MenuItem value={0} disabled>Seleccione...</MenuItem>
                  {marcas.map(m=> <MenuItem key={m.id} value={m.id}>{m.nombre}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField select label="Categoría" value={form.id_categoria||0} onChange={handleChange('id_categoria')} fullWidth size="small" error={!form.id_categoria} helperText={!form.id_categoria ? 'Seleccione una categoría' : undefined}>
                  <MenuItem value={0} disabled>Seleccione...</MenuItem>
                  {categorias.map(c=> <MenuItem key={c.id} value={c.id}>{c.nombre}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField select label="Unidad" value={form.id_unidad_medida||0} onChange={handleChange('id_unidad_medida')} fullWidth size="small" error={!form.id_unidad_medida} helperText={!form.id_unidad_medida ? 'Seleccione una unidad' : undefined}>
                  <MenuItem value={0} disabled>Seleccione...</MenuItem>
                  {unidades.map(u=> <MenuItem key={u.id} value={u.id}>{u.nombre} ({u.abreviatura})</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Modelo" value={form.modelo||''} onChange={handleChange('modelo')} fullWidth size="small" />
              </Grid>
              {/* Stock mínimo y criticidad se gestionan en Gestión de Stock */}
              <Grid item xs={12} sm={6}>
                <TextField label="Precio costo" type="number" value={form.precio_costo||0} onChange={handleChange('precio_costo')} fullWidth size="small" InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Precio venta" type="number" value={form.precio_venta||0} onChange={handleChange('precio_venta')} fullWidth size="small" InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }} />
              </Grid>
              {/* El stock se administra en Gestión de Stock */}
            </Grid>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Box sx={{ display:'flex', flexDirection:'column', alignItems:'stretch', gap:1.5 }}>
              <Box sx={{ display:'flex', flexDirection:'column', alignItems:'center', gap:1 }}>
                <Avatar variant="rounded" src={(((previewUrl || form.url_imagen || '') as string) && String(previewUrl || form.url_imagen).startsWith('/uploads') ? `${form.url_imagen}?v=${imgVer}` : (previewUrl || form.url_imagen || '') as string)} sx={{ width: 180, height: 180 }} />
                <Box sx={{ display:'flex', gap:1 }}>
                  <Button variant="outlined" startIcon={<UploadIcon />} onClick={triggerUpload} disabled={subiendo}>{subiendo? 'Subiendo...':'Subir fotos'}</Button>
                  {form.url_imagen && (
                    <Tooltip title="Quitar imagen principal (compatibilidad)">
                      <span>
                        <IconButton color="error" onClick={async()=>{
                          if (isEdit && producto) {
                            try { await productoService.update(producto.id, { url_imagen: null }); } catch (e:any){ setErrorMsg(e?.response?.data?.message || 'No se pudo quitar la imagen'); }
                          }
                          setForm(prev=> ({ ...prev, url_imagen: null as any }));
                          if (previewUrl) { URL.revokeObjectURL(previewUrl); setPreviewUrl(null); }
                        }}><DeleteIcon /></IconButton>
                      </span>
                    </Tooltip>
                  )}
                </Box>
              </Box>
              {isEdit && (
                <>
                  <Divider />
                  <Typography variant="subtitle2" sx={{ fontWeight:700 }}>Imágenes del carrusel</Typography>
                  <Box sx={{ display:'flex', flexDirection:'column', gap:1, maxHeight: 320, overflowY: 'auto' }}>
                    {imagenes.length === 0 && (
                      <Typography variant="caption" color="text.secondary">No hay imágenes cargadas</Typography>
                    )}
                    {imagenes.map((img, idx)=>(
                      <Box key={img.id} sx={{ position:'relative', border:'1px solid', borderColor:'divider', borderRadius:1, p:0.5, display:'flex', alignItems:'center', gap:1 }}>
                        <Avatar variant="rounded" src={img.url.startsWith('/uploads') ? `${img.url}?v=${imgVer}` : img.url} sx={{ width: 96, height: 96, flexShrink:0 }} />
                        <Box sx={{ display:'flex', gap:0.5, alignItems:'center', ml:'auto' }}>
                          <Tooltip title={form.url_imagen === img.url ? 'Imagen principal' : 'Hacer principal'}>
                            <span>
                              <IconButton size="small" color={form.url_imagen === img.url ? 'warning' : 'default'} onClick={()=> setAsMain(img.id)}>
                                {form.url_imagen === img.url ? <StarIcon fontSize="inherit" /> : <StarBorderIcon fontSize="inherit" />}
                              </IconButton>
                            </span>
                          </Tooltip>
                          <Tooltip title="Mover a la izquierda"><span><IconButton size="small" onClick={()=>moveImage(idx,-1)} disabled={idx===0}><ArrowBackIcon fontSize="inherit" /></IconButton></span></Tooltip>
                          <Tooltip title="Mover a la derecha"><span><IconButton size="small" onClick={()=>moveImage(idx,1)} disabled={idx===imagenes.length-1}><ArrowForwardIcon fontSize="inherit" /></IconButton></span></Tooltip>
                          <Tooltip title="Eliminar"><span><IconButton size="small" color="error" onClick={()=>deleteImage(img.id)}><DeleteIcon fontSize="inherit" /></IconButton></span></Tooltip>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </>
              )}
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={()=>onClose()}>Cancelar</Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={
            saving ||
            !(form.nombre && form.nombre.trim()) ||
            !form.id_marca || form.id_marca === 0 ||
            !form.id_categoria || form.id_categoria === 0 ||
            !form.id_unidad_medida || form.id_unidad_medida === 0
          }
        >
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
