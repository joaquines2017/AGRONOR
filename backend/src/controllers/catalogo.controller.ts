import { Request, Response } from 'express';
import { PaisService } from '../services/pais.service';
import { ProvinciaService } from '../services/provincia.service';
import { LocalidadService } from '../services/localidad.service';
import { BarrioService } from '../services/barrio.service';
import { TipoDocumentoService } from '../services/tipo-documento.service';
import { MarcaService } from '../services/marca.service';
import { CategoriaService } from '../services/categoria.service';
import { UnidadMedidaService } from '../services/unidad-medida.service';

export class CatalogoController {
  private paisService = new PaisService();
  private provinciaService = new ProvinciaService();
  private localidadService = new LocalidadService();
  private barrioService = new BarrioService();
  private tipoDocumentoService = new TipoDocumentoService();
  private marcaService = new MarcaService();
  private categoriaService = new CategoriaService();
  private unidadMedidaService = new UnidadMedidaService();

  async paises(_req: Request, res: Response) {
    const data = await this.paisService.findAll();
    res.json(data);
  }
  async provincias(req: Request, res: Response) {
    const idPais = req.query.idPais ? parseInt(String(req.query.idPais)) : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const data = q
      ? await this.provinciaService.searchByName(q, idPais)
      : idPais
        ? await this.provinciaService.findByPais(idPais)
        : await this.provinciaService.findAll();
    res.json(data);
  }
  async localidades(req: Request, res: Response) {
    const idProvincia = req.query.idProvincia ? parseInt(String(req.query.idProvincia)) : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const data = q
      ? await this.localidadService.searchByName(q, idProvincia)
      : idProvincia
        ? await this.localidadService.findByProvincia(idProvincia)
        : await this.localidadService.findAll();
    res.json(data);
  }
  async barrios(req: Request, res: Response) {
    const idLocalidad = req.query.idLocalidad ? parseInt(String(req.query.idLocalidad)) : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const data = q
      ? await this.barrioService.searchByName(q, idLocalidad)
      : idLocalidad
        ? await this.barrioService.findByLocalidad(idLocalidad)
        : await this.barrioService.findAll();
    res.json(data);
  }

  async tiposDocumento(_req: Request, res: Response) {
    const data = await this.tipoDocumentoService.findAll();
    res.json(data);
  }

  async marcas(req: Request, res: Response) {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const data = q ? await this.marcaService.searchByName(q) : await this.marcaService.findAll();
    res.json(data);
  }
  async crearMarca(req: Request, res: Response) {
    try {
      const { nombre, descripcion } = req.body;
      const r = await this.marcaService.create(nombre, descripcion);
      return res.status(201).json(r);
    } catch (e: any) {
      if (e.message && e.message.includes('existe')) return res.status(409).json({ message: e.message });
      return res.status(500).json({ message: 'Error al crear marca' });
    }
  }
  async actualizarMarca(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const r = await this.marcaService.update(id, req.body);
      return res.json(r);
    } catch (e: any) {
      if (e.message === 'Marca no encontrada') return res.status(404).json({ message: e.message });
      if (e.message && e.message.includes('existe')) return res.status(409).json({ message: e.message });
      return res.status(500).json({ message: 'Error al actualizar marca' });
    }
  }
  async eliminarMarca(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      await this.marcaService.remove(id);
      return res.status(204).send();
    } catch (e: any) {
      if (e.message === 'Marca no encontrada') return res.status(404).json({ message: e.message });
      return res.status(500).json({ message: 'Error al eliminar marca' });
    }
  }

  async categorias(req: Request, res: Response) {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const data = q ? await this.categoriaService.searchByName(q) : await this.categoriaService.findAll();
    res.json(data);
  }
  async crearCategoria(req: Request, res: Response) {
    try {
      const { nombre, descripcion } = req.body;
      const r = await this.categoriaService.create(nombre, descripcion);
      return res.status(201).json(r);
    } catch (e: any) {
      if (e.message && e.message.includes('existe')) return res.status(409).json({ message: e.message });
      return res.status(500).json({ message: 'Error al crear categoría' });
    }
  }
  async actualizarCategoria(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const r = await this.categoriaService.update(id, req.body);
      return res.json(r);
    } catch (e: any) {
      if (e.message === 'Categoría no encontrada') return res.status(404).json({ message: e.message });
      if (e.message && e.message.includes('existe')) return res.status(409).json({ message: e.message });
      return res.status(500).json({ message: 'Error al actualizar categoría' });
    }
  }
  async eliminarCategoria(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      await this.categoriaService.remove(id);
      return res.status(204).send();
    } catch (e: any) {
      if (e.message === 'Categoría no encontrada') return res.status(404).json({ message: e.message });
      return res.status(500).json({ message: 'Error al eliminar categoría' });
    }
  }

  async unidadesMedida(req: Request, res: Response) {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const data = q ? await this.unidadMedidaService.searchByName(q) : await this.unidadMedidaService.findAll();
    res.json(data);
  }
  async crearUnidad(req: Request, res: Response) {
    try {
      const { nombre, abreviatura, permite_decimales, descripcion } = req.body;
      const r = await this.unidadMedidaService.create(nombre, abreviatura, !!permite_decimales, descripcion);
      return res.status(201).json(r);
    } catch (e: any) {
      if (e.message && e.message.includes('existe')) return res.status(409).json({ message: e.message });
      return res.status(500).json({ message: 'Error al crear unidad' });
    }
  }
  async actualizarUnidad(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const r = await this.unidadMedidaService.update(id, req.body);
      return res.json(r);
    } catch (e: any) {
      if (e.message === 'Unidad no encontrada') return res.status(404).json({ message: e.message });
      if (e.message && e.message.includes('existe')) return res.status(409).json({ message: e.message });
      return res.status(500).json({ message: 'Error al actualizar unidad' });
    }
  }
  async eliminarUnidad(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      await this.unidadMedidaService.remove(id);
      return res.status(204).send();
    } catch (e: any) {
      if (e.message === 'Unidad no encontrada') return res.status(404).json({ message: e.message });
      return res.status(500).json({ message: 'Error al eliminar unidad' });
    }
  }
}
