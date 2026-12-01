import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

import { ReportService, ReporteVentasResponse } from '../../../services/report.service';

@Component({
  selector: 'app-sales-report',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDatepickerModule,
    MatNativeDateModule,
    DatePipe,
    DecimalPipe
  ],
  templateUrl: './sales-report.component.html',
  styleUrls: ['./sales-report.component.css']
})
export class SalesReportComponent implements OnInit {
  fechaInicioDate: Date | null = null;
  fechaFinDate: Date | null = null;
  estadoSeleccionado: string = 'TODOS';
  periodoActivo: 'hoy' | '7dias' | 'mes' | '30dias' | 'custom' = 'mes';

  reporte: ReporteVentasResponse | null = null;
  isLoading: boolean = false;
  isDownloading: boolean = false;
  errorMessage: string | null = null;

  displayedColumns: string[] = ['id', 'fecha', 'cliente', 'estado', 'metodoPago', 'productos', 'total'];

  estadosOptions = [
    { value: 'TODOS', label: 'Todos los estados' },
    { value: 'entregado', label: 'Entregado' },
    { value: 'enviado', label: 'Enviado' },
    { value: 'procesado', label: 'Procesado' },
    { value: 'pendiente', label: 'Pendiente' },
    { value: 'cancelado_cliente', label: 'Cancelado por Cliente' },
    { value: 'cancelado_sistema', label: 'Cancelado por Sistema' },
    { value: 'pago_fallido', label: 'Pago Fallido' }
  ];

  constructor(
    private reportService: ReportService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.setQuickPeriod('mes');
  }

  setQuickPeriod(tipo: 'hoy' | '7dias' | 'mes' | '30dias'): void {
    const hoy = new Date();
    const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const fin = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

    if (tipo === '7dias') {
      inicio.setDate(fin.getDate() - 6);
    } else if (tipo === 'mes') {
      inicio.setDate(1);
    } else if (tipo === '30dias') {
      inicio.setDate(fin.getDate() - 29);
    }

    this.periodoActivo = tipo;
    this.fechaInicioDate = inicio;
    this.fechaFinDate = fin;
    this.consultarReporte();
  }

  onDateManualChange(): void {
    this.periodoActivo = 'custom';
  }

  consultarReporte(): void {
    const rango = this.getValidDateRange();
    if (!rango) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    this.reportService.getSalesReport(rango.inicio, rango.fin, this.estadoSeleccionado).subscribe({
      next: (data) => {
        this.reporte = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error al consultar reporte:', err);
        this.errorMessage = 'No se pudo cargar el reporte de ventas. Verifica tu sesión de administrador.';
        this.isLoading = false;
      }
    });
  }

  descargarPdf(): void {
    const rango = this.getValidDateRange();
    if (!rango) {
      this.snackBar.open(this.errorMessage || 'Selecciona un rango de fechas válido.', 'Cerrar', { duration: 3000 });
      return;
    }

    this.isDownloading = true;
    this.reportService.downloadSalesReportPdf(rango.inicio, rango.fin, this.estadoSeleccionado).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `reporte-ventas-${rango.inicio}_a_${rango.fin}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        this.isDownloading = false;
        this.snackBar.open('Reporte PDF descargado correctamente.', 'Cerrar', { duration: 3000 });
      },
      error: (err) => {
        console.error('Error al descargar PDF:', err);
        this.isDownloading = false;
        this.snackBar.open('Error al generar el PDF del reporte.', 'Cerrar', { duration: 4000 });
      }
    });
  }

  getEstadoLegible(estado: string): string {
    const found = this.estadosOptions.find(e => e.value === estado);
    return found ? found.label : estado;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'procesado':
      case 'enviado':
      case 'entregado':
        return 'badge-success';
      case 'pendiente':
        return 'badge-pending';
      default:
        return 'badge-danger';
    }
  }

  private getValidDateRange(): { inicio: string; fin: string } | null {
    if (!this.fechaInicioDate || !this.fechaFinDate || isNaN(this.fechaInicioDate.getTime()) || isNaN(this.fechaFinDate.getTime())) {
      this.errorMessage = 'Selecciona o escribe una fecha de inicio y una fecha de fin válidas.';
      return null;
    }

    const inicio = this.formatDateIso(this.fechaInicioDate);
    const fin = this.formatDateIso(this.fechaFinDate);

    if (inicio > fin) {
      this.errorMessage = 'La fecha de inicio no puede ser posterior a la fecha de fin.';
      return null;
    }

    this.errorMessage = null;
    return { inicio, fin };
  }

  private formatDateIso(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
