import { useEffect, useMemo, useState } from 'react';
import { Box, Button, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography, Alert, TablePagination, Avatar, Chip, Drawer, Divider } from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon, Close as CloseIcon, ChevronLeft as ChevronLeftIcon, ChevronRight as ChevronRightIcon, Star as StarIcon, FileDownload as FileDownloadIcon, TableChart as TableChartIcon, PictureAsPdf as PictureAsPdfIcon } from '@mui/icons-material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { productoService, ProductoDTO } from '../services/productoService';
import ListAltIcon from '@mui/icons-material/ListAlt';
import { useNavigate } from 'react-router-dom';
import ProductoFormDialog from '@/features/productos/components/ProductoFormDialog';
import { exportToCSV, exportToPDF, exportToXLSX } from '@/utils/exportUtils';

function normalize(s: string){return (s||'').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');}

export default function ProductoList(){
  const navigate = useNavigate();
  const [items, setItems] = useState<ProductoDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [error, setError] = useState<string|null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openForm, setOpenForm] = useState<{open:boolean; item: ProductoDTO|null}>({open:false, item:null});
  const [selected, setSelected] = useState<ProductoDTO | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [imgVer, setImgVer] = useState(0);
  const imagesForSelected = useMemo(() => {
    if (!selected) return [] as string[];
    const arr: string[] = [];
    
    // Primero verificar si hay una imagen marcada como principal en el carrusel
    const imagenPrincipal = selected.url_imagen;
    
    if (selected.imagenes && selected.imagenes.length) {
      // Ordenar las imágenes por orden
      const imagenesOrdenadas = selected.imagenes
        .sort((a,b)=> (a.orden??0)-(b.orden??0) || a.id-b.id)
        .map(x=>x.url);
      
      // Si hay imagen principal y está en el carrusel, moverla al principio
      if (imagenPrincipal && imagenesOrdenadas.includes(imagenPrincipal)) {
        // Filtrar la imagen principal y luego agregarla al inicio
        const otraImagenes = imagenesOrdenadas.filter(url => url !== imagenPrincipal);
        arr.push(imagenPrincipal, ...otraImagenes);
      } else {
        // Si no está en el carrusel, agregar todas las imágenes
        arr.push(...imagenesOrdenadas);
        // Y agregar la imagen principal al inicio si existe y no está duplicada
        if (imagenPrincipal && !arr.includes(imagenPrincipal)) {
          arr.unshift(imagenPrincipal);
        }
      }
    } else if (imagenPrincipal) {
      // Solo hay imagen principal, agregarla
      arr.push(imagenPrincipal);
    }
    
    return arr;
  }, [selected]);

  const load = async()=>{ setLoading(true); try{ const data = await productoService.list(); setItems(data); setError(null);} catch(e){ setError('Error al cargar productos'); console.error(e);} finally{ setLoading(false);} };
  useEffect(()=>{ load(); },[]);

  const filtered = useMemo(()=>{
    const nq = normalize(q);
    return items.filter(p=> [p.codigo,p.nombre,p.descripcion,p.marca?.nombre,p.categoria?.nombre,p.modelo].some(v=>normalize(String(v||'')).includes(nq)) );
  },[items,q]);
  const displayed = filtered.slice(page*rowsPerPage, page*rowsPerPage+rowsPerPage);

  const remove = async(id:number)=>{ await productoService.remove(id); await load(); };
  const refreshSelected = async ()=>{
    if (!selected) return;
    try {
      // Recargar la lista completa y buscar el producto actualizado
      const res = await productoService.list();
      const found = res.find(x=> x.id === selected.id);
      if (found) { 
        setSelected(found); 
        setImgVer(v=>v+1);
        // Si no hay imágenes, resetear el índice del carrusel
        const totalImages = (found.imagenes?.length || 0) + (found.url_imagen ? 1 : 0);
        if (totalImages === 0) {
          setCarouselIndex(0);
        } else if (carouselIndex >= totalImages) {
          // Si el índice actual es mayor que el total de imágenes, ajustarlo
          setCarouselIndex(Math.max(0, totalImages - 1));
        }
      }
      // También actualizar la lista principal
      setItems(res);
    } catch (e) {
      console.error('Error al refrescar producto seleccionado:', e);
    }
  };

  const formatMoney = (n:number)=> new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  return (
    <Box sx={{ p: 3, width: '100%', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1.5 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 600, color: 'text.primary', mr: 1 }}>
          Catálogo de Productos
        </Typography>
        <Box sx={{ flex: 1 }} />
        <TextField size="small" placeholder="Buscar por código, nombre, marca, categoría" value={q} onChange={e=>{ setQ(e.target.value); setPage(0); }} sx={{ width: 360 }} />
        <Tooltip title="Exportar CSV" arrow>
          <span>
            <IconButton size="small" sx={{ color:'primary.main' }} onClick={()=>{
              const headers = ['ID','Código','Nombre','Marca','Categoría','Unidad','Precio Costo','Precio Venta','Stock','Stock Mín.'];
              const rows = filtered.map(p=> ({
                ID: p.id,
                'Código': p.codigo,
                'Nombre': p.nombre,
                'Marca': p.marca?.nombre || '',
                'Categoría': p.categoria?.nombre || '',
                'Unidad': p.unidad_medida?.abreviatura || p.unidad_medida?.nombre || '',
                'Precio Costo': `$ ${formatMoney(Number(p.precio_costo ?? 0))}`,
                'Precio Venta': `$ ${formatMoney(Number(p.precio_venta ?? 0))}`,
                'Stock': Number(p.stock ?? 0),
                'Stock Mín.': typeof p.stock_minimo === 'number' ? Number(p.stock_minimo) : ''
              }));
              exportToCSV(rows, { headers, fileName: 'productos.csv' });
            }}>
              <FileDownloadIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Exportar Excel (.xlsx)" arrow>
          <span>
            <IconButton size="small" sx={{ color:'success.main' }} onClick={()=>{
              const headers = ['ID','Código','Nombre','Marca','Categoría','Unidad','Precio Costo','Precio Venta','Stock','Stock Mín.'];
              const rows = filtered.map(p=> ({
                ID: p.id,
                'Código': p.codigo,
                'Nombre': p.nombre,
                'Marca': p.marca?.nombre || '',
                'Categoría': p.categoria?.nombre || '',
                'Unidad': p.unidad_medida?.abreviatura || p.unidad_medida?.nombre || '',
                'Precio Costo': `$ ${formatMoney(Number(p.precio_costo ?? 0))}`,
                'Precio Venta': `$ ${formatMoney(Number(p.precio_venta ?? 0))}`,
                'Stock': Number(p.stock ?? 0),
                'Stock Mín.': typeof p.stock_minimo === 'number' ? Number(p.stock_minimo) : ''
              }));
              exportToXLSX(rows, { headers, sheetName: 'Productos', fileName: 'productos.xlsx' });
            }}>
              <TableChartIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Exportar PDF" arrow>
          <span>
            <IconButton size="small" sx={{ color:'error.main' }} onClick={()=>{
              const headerRow = ['ID','Código','Nombre','Marca','Categoría','Unidad','P. Costo','P. Venta','Stock','Stock Mín.'];
              const body = filtered.map(p=> [
                p.id,
                p.codigo,
                p.nombre,
                p.marca?.nombre || '',
                p.categoria?.nombre || '',
                p.unidad_medida?.abreviatura || p.unidad_medida?.nombre || '',
                `$ ${formatMoney(Number(p.precio_costo ?? 0))}`,
                `$ ${formatMoney(Number(p.precio_venta ?? 0))}`,
                Number(p.stock ?? 0).toFixed(2),
                typeof p.stock_minimo === 'number' ? Number(p.stock_minimo).toFixed(2) : ''
              ]);
              exportToPDF(body, { headerRow, title: 'Productos', fileName: 'productos.pdf', landscape: true });
            }}>
              <PictureAsPdfIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Button variant="contained" startIcon={<AddIcon />} onClick={()=>setOpenForm({open:true,item:null})} sx={{ boxShadow:'none', minHeight:32, px:1.5, '& .MuiButton-startIcon':{ mr:0.5 }, '&:hover':{ boxShadow:'none' } }} size="small">Nuevo Producto</Button>
      </Box>

      {error && (<Alert severity="error" sx={{ mb:2 }}>{error}</Alert>)}

      <Paper elevation={1} sx={{ borderRadius: 2 }}>
        <TableContainer sx={{ maxHeight: 'calc(100vh - 220px)' }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 72 }}>Foto</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, minWidth: 160 }}>Código</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, minWidth: 240 }}>Nombre</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, minWidth: 180 }}>Marca</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, minWidth: 180 }}>Categoría</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 120 }}>Precio Costo</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 120 }}>Precio Venta</TableCell>
                <TableCell align="right" sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, width: 110 }}>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ py:6 }}>Cargando...</TableCell></TableRow>
              ) : displayed.length === 0 ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ py:6 }}>No se encontraron productos</TableCell></TableRow>
              ) : (
                displayed.map(p=> (
                  <TableRow key={p.id}
                    hover
                    sx={{ transition: 'background-color .15s ease', '&:hover': { backgroundColor: (t)=>t.palette.grey[300], '& > td, & > th': { backgroundColor: (t)=>t.palette.grey[300], transition: 'background-color .15s ease' } } }}
                    onClick={() => { setSelected(p); setDrawerOpen(true); setCarouselIndex(0); }}
                  >
                    <TableCell sx={{ width:72 }}>
                      <Avatar variant="rounded" src={(p.url_imagen || undefined) as string} alt={p.nombre} sx={{ width: 48, height: 48 }} />
                    </TableCell>
                    <TableCell sx={{ minWidth:160 }}><Typography noWrap sx={{ fontWeight:700 }}>{p.codigo}</Typography></TableCell>
                    <TableCell sx={{ minWidth:240 }}>
                      <Box sx={{ display:'flex', alignItems:'center', gap:0.5, overflow:'hidden' }}>
                        <Typography noWrap>{p.nombre}</Typography>
                        {p.stock <= (p.stock_minimo ?? 0) && (
                          <Tooltip title="Stock crítico" arrow>
                            <WarningAmberIcon fontSize="small" color="error" />
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ minWidth:180 }}><Typography noWrap sx={{ color:'text.secondary' }}>{p.marca?.nombre}</Typography></TableCell>
                    <TableCell sx={{ minWidth:180 }}><Typography noWrap sx={{ color:'text.secondary' }}>{p.categoria?.nombre}</Typography></TableCell>
                    <TableCell sx={{ width:120 }}><Typography noWrap>$ {formatMoney(Number(p.precio_costo ?? 0))}</Typography></TableCell>
                    <TableCell sx={{ width:120 }}><Typography noWrap>$ {formatMoney(Number(p.precio_venta ?? 0))}</Typography></TableCell>
                    <TableCell align="right" sx={{ width:110 }}>
                      <Box sx={{ display:'flex', gap:0.25, justifyContent:'flex-end' }}>
                        <Tooltip title="Movimientos de stock" arrow>
                          <IconButton size="small" sx={{ color:'secondary.dark' }} onClick={(e)=>{ e.stopPropagation(); navigate(`/stock/movimientos?idProducto=${p.id}`); }}>
                            <ListAltIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Editar" arrow><IconButton size="small" sx={{ color:'primary.dark' }} onClick={(e)=>{ e.stopPropagation(); setOpenForm({open:true,item:p}); }}><EditIcon fontSize="small"/></IconButton></Tooltip>
                        <Tooltip title="Eliminar" arrow><IconButton size="small" sx={{ color:'error.main' }} onClick={(e)=>{ e.stopPropagation(); remove(p.id); }}><DeleteIcon fontSize="small"/></IconButton></Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={filtered.length} page={page} onPageChange={(_e,n)=>setPage(n)} rowsPerPage={rowsPerPage} onRowsPerPageChange={(e)=>{ setRowsPerPage(parseInt(e.target.value,10)); setPage(0); }} rowsPerPageOptions={[5,10,25]} labelRowsPerPage="Filas por página" />
      </Paper>

      {openForm.open && (
        <ProductoFormDialog open={openForm.open} producto={openForm.item} onClose={(ok?: boolean)=>{ setOpenForm({open:false,item:null}); if(ok) load(); }} />
      )}

      <Drawer anchor="right" open={drawerOpen} onClose={()=>{ setDrawerOpen(false); setSelected(null); }} PaperProps={{ sx:{ width: 520, p: 2 } }}>
        <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between', mb:1 }}>
          <Typography variant="h6" sx={{ fontWeight:700 }}>Detalle de producto</Typography>
          <IconButton onClick={()=>{ setDrawerOpen(false); setSelected(null); }}><CloseIcon /></IconButton>
        </Box>
        <Divider sx={{ mb:2 }} />
        {selected ? (
          <Box sx={{ display:'flex', flexDirection:'column', gap:2 }}>
            {/* Header con nombre y acciones */}
            <Box sx={{ display:'flex', alignItems:'center', justifyContent:'space-between', mb: -1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight:700, pr:1 }} noWrap>{selected.nombre}</Typography>
              <Box sx={{ display:'flex', gap:1 }}>
                <Tooltip title="Editar"><span><IconButton size="small" color="primary" onClick={()=>{ setOpenForm({open:true,item:selected}); }}><EditIcon fontSize="small" /></IconButton></span></Tooltip>
                <Tooltip title="Movimientos de stock"><span><IconButton size="small" color="secondary" onClick={()=>{ navigate(`/stock/movimientos?idProducto=${selected.id}`); }}><ListAltIcon fontSize="small" /></IconButton></span></Tooltip>
                <Tooltip title="Eliminar"><span><IconButton size="small" color="error" onClick={async()=>{ if (selected && window.confirm('¿Eliminar producto?')) { await remove(selected.id); setDrawerOpen(false); setSelected(null); } }}><DeleteIcon fontSize="small" /></IconButton></span></Tooltip>
              </Box>
            </Box>

            {/* Carrusel simple */}
            <Box sx={{ position:'relative', bgcolor:(t)=>t.palette.grey[100], borderRadius:2, p:1, display:'flex', alignItems:'center', justifyContent:'center', minHeight: 260 }}
                 onKeyDown={(e)=>{
                   if (e.key === 'ArrowLeft') setCarouselIndex(i=> Math.max(0, i-1));
                   if (e.key === 'ArrowRight') setCarouselIndex(i=> Math.max(0, Math.min(imagesForSelected.length-1, i+1)));
                 }}
                 tabIndex={0}
            >
              {(() => {
                const images = imagesForSelected;
                const hasImages = images.length > 0;
                const safeIndex = Math.max(0, Math.min(carouselIndex, Math.max(0, images.length - 1)));
                const raw = images[safeIndex] || '';
                const current = raw && raw.startsWith('/uploads') ? `${raw}?v=${imgVer}` : raw;
                return (
                  <>
                    <Avatar variant="rounded" src={hasImages ? current : ''} alt={selected.nombre} sx={{ width: 260, height: 260, boxShadow:1, bgcolor:'white' }} />
                    <IconButton size="small" onClick={()=> setCarouselIndex((i)=> Math.max(0, i-1))} disabled={images.length <= 1} sx={{ position:'absolute', left: 4, bgcolor:'white', '&:disabled':{ opacity: 0.4 } }}>
                      <ChevronLeftIcon />
                    </IconButton>
                    <IconButton size="small" onClick={()=> setCarouselIndex((i)=> Math.min(images.length-1, i+1))} disabled={images.length <= 1} sx={{ position:'absolute', right: 4, bgcolor:'white', '&:disabled':{ opacity: 0.4 } }}>
                      <ChevronRightIcon />
                    </IconButton>
                    {/* Acciones sobre la imagen actual */}
                    {hasImages && (
                      <Box sx={{ position:'absolute', top: 6, right: 40, display:'flex', gap:0.5 }}>
                        <Tooltip title="Hacer principal">
                          <span>
                            <IconButton size="small" sx={{ bgcolor:'white' }} onClick={async()=>{
                              // buscar idImagen por url actual (sin cache-buster)
                              const idImg = selected.imagenes?.find(i=> i.url === raw)?.id;
                              if (idImg) { await productoService.setMainImage(selected.id, idImg); await refreshSelected(); }
                            }}>
                              <StarIcon fontSize="small" color={selected.url_imagen === raw ? 'warning' : 'disabled'} />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Eliminar imagen">
                          <span>
                            <IconButton size="small" sx={{ bgcolor:'white' }} color="error" onClick={async()=>{
                              const idImg = selected.imagenes?.find(i=> i.url === raw)?.id;
                              if (idImg && window.confirm('¿Eliminar esta imagen?')) {
                                await productoService.deleteImage(selected.id, idImg);
                                await refreshSelected();
                                setCarouselIndex(0);
                              }
                            }}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Box>
                    )}
                    {images.length > 1 && hasImages && (
                      <Box sx={{ position:'absolute', bottom: 6, display:'flex', gap:0.5, px:1, py:0.5, bgcolor:'rgba(255,255,255,0.6)', borderRadius: 2 }}>
                        {images.map((_, idx) => (
                          <Box key={idx} onClick={()=> setCarouselIndex(idx)} sx={{ width:8, height:8, borderRadius:'50%', cursor:'pointer', bgcolor: idx === safeIndex ? 'primary.main' : 'grey.400' }} />
                        ))}
                      </Box>
                    )}
                  </>
                );
              })()}
            </Box>

            {/* Chips de info */}
            <Box sx={{ display:'flex', gap:1, flexWrap:'wrap' }}>
              <Chip size="small" label={`Código: ${selected.codigo}`} variant="outlined" />
              {selected.marca?.nombre && <Chip size="small" label={`Marca: ${selected.marca.nombre}`} variant="outlined"/>}
              {selected.categoria?.nombre && <Chip size="small" label={`Categoría: ${selected.categoria.nombre}`} variant="outlined"/>}
              {selected.unidad_medida?.abreviatura && <Chip size="small" label={`Unidad: ${selected.unidad_medida.abreviatura}`} variant="outlined"/>}
            </Box>
            <Box sx={{ display:'flex', gap:1, flexWrap:'wrap' }}>
              <Chip size="small" label={`Costo: $ ${formatMoney(Number(selected.precio_costo ?? 0))}`} />
              <Chip size="small" label={`Venta: $ ${formatMoney(Number(selected.precio_venta ?? 0))}`} color="success" />
            </Box>

            <Divider />
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight:700, mb:0.5 }}>Descripción</Typography>
              <Typography variant="body2" sx={{ whiteSpace:'pre-wrap', color:'text.secondary' }}>{selected.descripcion || 'Sin descripción'}</Typography>
            </Box>
          </Box>
        ) : (
          <Typography variant="body2">Seleccione un producto para ver los detalles</Typography>
        )}
      </Drawer>
    </Box>
  );
}
