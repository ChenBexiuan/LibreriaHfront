export type EstadoPedido =
  | 'pendiente'
  | 'procesado'
  | 'enviado'
  | 'entregado'
  | 'cancelado_cliente'
  | 'cancelado_sistema'
  | 'pago_fallido';

export interface CartItemRequest {
  productId: number;
  cantidad: number;
}

export interface ConfirmarCompraRequest {
  idMetodoPago: number;
  items: CartItemRequest[];
  paymentMethodId?: string;
  nombre: string;
  direccion: string;
  ciudad: string;
  codigoPostal: string;
}

export interface OrderDetailResponse {
  id: number;
  idProducto: number;
  tituloProducto: string;
  imagenProductoUrl: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface PedidoResponse {
  id: number;
  idUsuario: number;
  nombreUsuario: string;
  metodoPagoNombre: string;
  estado: EstadoPedido;
  total: number;
  fecha: string;
  createdAt: string;
  updatedAt: string;
  detalles: OrderDetailResponse[];
  clientSecret?: string;
  paymentIntentId?: string;
  paymentStatus?: string;
}
