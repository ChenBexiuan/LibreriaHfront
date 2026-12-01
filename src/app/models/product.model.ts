import { Category } from './category.model';

export interface ProductoMasVendidoDTO {
  id: number;
  codigo: string;
  nombre: string;
  marca: string;
  imagenUrl: string;
  precio: number;
  cantidadTotalVendida: number;
}

export interface Product {
  id: number;
  codigo: string;
  nombre: string;
  marca: string;
  descripcion: string;
  precio: number;
  stock: number;
  imagenUrl: string;
  idCategoria: number;
  categoria: Category;
  createdAt: string;
  updatedAt: string;
}

export interface ProductDTO {
  id: number | null;
  codigo: string;
  nombre: string;
  marca: string;
  descripcion: string;
  precio: number;
  stock: number;
  imagenUrl: string;
  idCategoria: number | null;
}

export interface CartItem extends Product {
  quantity: number;
}
