import { Request, Response } from 'express';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { ProveedorService } from '../services/proveedor.service';
import { CreateProveedorDto, UpdateProveedorDto } from '../dtos/proveedor.dto';

export class ProveedorController {
  private service = new ProveedorService();

  async crear(req: Request, res: Response): Promise<Response> {
    try {
      const dto = plainToClass(CreateProveedorDto, req.body);
      const errs = await validate(dto);
      if (errs.length) return res.status(400).json({ errores: errs.map(e=>e.constraints) });
      const created = await this.service.crear(dto);
      return res.status(201).json(created);
    } catch (e: any) { return res.status(e.message?.includes('CUIT')?409:500).json({ message: e.message || 'Error al crear proveedor' }); }
  }

  async listar(req: Request, res: Response): Promise<Response> {
    try {
      const estado = String(req.query.estado||'activos');
      const items= await this.service.listar(estado as any);
      return res.json(items);
    } catch { return res.status(500).json({ message: 'Error al listar proveedores' }); }
  }
  async obtener(req: Request, res: Response): Promise<Response> { try{ const item= await this.service.obtener(Number(req.params.id)); return res.json(item); } catch(e:any){ return res.status(e.message==='Proveedor no encontrado'?404:500).json({ message: e.message || 'Error al obtener proveedor' }); } }
  async actualizar(req: Request, res: Response): Promise<Response> {
    try {
      const dto = plainToClass(UpdateProveedorDto, req.body);
      const errs = await validate(dto);
      if (errs.length) return res.status(400).json({ errores: errs.map(e=>e.constraints) });
      const updated = await this.service.actualizar(Number(req.params.id), dto);
      return res.json(updated);
    } catch (e:any) { return res.status(e.message?.includes('CUIT')?409: (e.message==='Proveedor no encontrado'?404:500)).json({ message: e.message || 'Error al actualizar proveedor' }); }
  }
  async eliminar(req: Request, res: Response): Promise<Response> { try{ await this.service.eliminar(Number(req.params.id)); return res.status(204).send(); } catch(e:any){ return res.status(e.message==='Proveedor no encontrado'?404:500).json({ message: e.message || 'Error al eliminar proveedor' }); } }
  async buscar(req: Request, res: Response): Promise<Response> { try{ const q = String(req.query.q||'').trim(); if(!q) return res.json([]); const r= await this.service.buscar(q); return res.json(r); } catch{ return res.status(500).json({ message:'Error al buscar proveedores' }); } }

  async exportCsv(req: Request, res: Response): Promise<Response> {
    try {
      const estado = String(req.query.estado||'activos');
      const q = String(req.query.q||'').trim().toLowerCase();
      const cuit = String(req.query.cuit||'').trim().toLowerCase();
      let data = await this.service.listar(estado as any);
      if (q) {
        data = data.filter(p => [p.razon_social, p.cuit, p.contacto, p.correo]
          .filter(Boolean)
          .map(v => String(v).toLowerCase())
          .some(v => v.includes(q)));
      }
      if (cuit) {
        data = data.filter(p => (p.cuit||'').toLowerCase().includes(cuit));
      }
      const header = ['ID','Razon Social','CUIT','Contacto','Correo','Telefono','Direccion','Activo'];
      const rows = data.map(p => [p.id, p.razon_social, p.cuit||'', p.contacto||'', p.correo||'', p.telefono||'', p.direccion||'', p.activo? 'SI':'NO']);
      const csv = [header, ...rows].map(r => r.map(x => `"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n');
      res.setHeader('Content-Type','text/csv; charset=utf-8');
      res.setHeader('Content-Disposition','attachment; filename="proveedores.csv"');
      return res.status(200).send('\uFEFF'+csv);
    } catch { return res.status(500).json({ message:'Error al exportar proveedores' }); }
  }
}
