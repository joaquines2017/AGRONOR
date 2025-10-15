import { Request, Response } from 'express';
import { dashboardService } from '../services/dashboardService';

export class DashboardController {
    async obtenerEstadisticas(_req: Request, res: Response) {
        try {
            const estadisticas = await dashboardService.obtenerEstadisticas();
            res.json(estadisticas);
        } catch (error) {
            console.error('Error al obtener estadísticas:', error);
            res.status(500).json({ 
                message: 'Error al obtener estadísticas del dashboard',
                error: error instanceof Error ? error.message : 'Error desconocido'
            });
        }
    }

    async obtenerActividadReciente(_req: Request, res: Response) {
        try {
            const actividad = await dashboardService.obtenerActividadReciente();
            res.json(actividad);
        } catch (error) {
            console.error('Error al obtener actividad reciente:', error);
            res.status(500).json({ 
                message: 'Error al obtener actividad reciente',
                error: error instanceof Error ? error.message : 'Error desconocido'
            });
        }
    }
}

export const dashboardController = new DashboardController();
