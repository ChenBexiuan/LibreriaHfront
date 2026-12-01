import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PedidoReporteItem {
  id: number;
  fecha: string;
  clienteNombre: string;
  clienteEmail: string;
  estado: string;
  metodoPago: string;
  cantidadItems: number;
  productosResumen: string;
  total: number;
}

export interface ReporteVentasResponse {
  fechaInicio: string;
  fechaFin: string;
  estadoFiltro: string;
  totalPedidos: number;
  totalProductosVendidos: number;
  ingresosTotales: number;
  ticketPromedio: number;
  pedidos: PedidoReporteItem[];
}

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private apiUrl = `${environment.apiUrl}/admin/reportes`;

  constructor(private http: HttpClient) {}

  getSalesReport(fechaInicio: string, fechaFin: string, estado: string = 'TODOS'): Observable<ReporteVentasResponse> {
    const params = new HttpParams()
      .set('fechaInicio', fechaInicio)
      .set('fechaFin', fechaFin)
      .set('estado', estado);

    return this.http.get<ReporteVentasResponse>(`${this.apiUrl}/ventas`, { params });
  }

  downloadSalesReportPdf(fechaInicio: string, fechaFin: string, estado: string = 'TODOS'): Observable<Blob> {
    const params = new HttpParams()
      .set('fechaInicio', fechaInicio)
      .set('fechaFin', fechaFin)
      .set('estado', estado);

    return this.http.get(`${this.apiUrl}/ventas/pdf`, {
      params,
      responseType: 'blob'
    });
  }
}
