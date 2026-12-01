import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ProductService } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';

import {
  Product,
  ProductDTO
} from '../../../models/product.model';

import { Category } from '../../../models/category.model';

@Component({
  selector: 'app-product-management',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    MatSelectModule,
    CurrencyPipe,
    MatCardModule
  ],
  templateUrl: './product-management.component.html',
  styleUrls: ['./product-management.component.css']
})
export class ProductManagementComponent implements OnInit, AfterViewInit {

  displayedColumns: string[] = [
    'id',
    'codigo',
    'nombre',
    'marca',
    'categoria',
    'precio',
    'stock',
    'acciones'
  ];

  dataSource: MatTableDataSource<Product> =
    new MatTableDataSource<Product>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  isLoading = true;
  errorMessage: string | null = null;

  categories: Category[] = [];

  showForm = false;
  productForm!: FormGroup;

  isEditing = false;
  editingProductId: number | null = null;

  formErrorMessage: string | null = null;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private snackBar: MatSnackBar,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {

    this.productForm = this.fb.group({

      codigo: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(50),
          Validators.pattern(/^[a-zA-Z0-9_-]+$/)
        ]
      ],

      nombre: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(150),
          Validators.pattern(/.*[a-zA-ZáéíóúÁÉÍÓÚñÑ].*/)
        ]
      ],

      marca: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(80),
          Validators.pattern(/.*[a-zA-ZáéíóúÁÉÍÓÚñÑ].*/)
        ]
      ],

      descripcion: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(500),
          Validators.pattern(/.*[a-zA-ZáéíóúÁÉÍÓÚñÑ].*/)
        ]
      ],

      precio: [
        null,
        [
          Validators.required,
          Validators.min(0.01),
          Validators.pattern(/^\d+(\.\d{1,2})?$/)
        ]
      ],

      stock: [
        null,
        [
          Validators.required,
          Validators.min(0),
          Validators.pattern(/^[0-9]+$/)
        ]
      ],

      idCategoria: [
        null,
        Validators.required
      ],

      imagenUrl: [
        '',
        [
          Validators.required,
          Validators.maxLength(500),
          Validators.pattern(
            /^https?:\/\/\S+\.(jpg|jpeg|png|webp)(\?\S*)?$/i
          )
        ]
      ]
    });

    this.loadProducts();
    this.loadCategories();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadProducts(): void {

    this.isLoading = true;
    this.errorMessage = null;

    this.productService.getAllProducts().subscribe({

      next: (products) => {
        this.dataSource.data = products;
        this.isLoading = false;
      },

      error: () => {
        this.errorMessage =
          'No se pudieron cargar los productos.';
        this.isLoading = false;
      }
    });
  }

  loadCategories(): void {

    this.categoryService.getAllCategories().subscribe({

      next: (categories) => {
        this.categories = categories;
      },

      error: () => {
        this.snackBar.open(
          'Error al cargar categorías.',
          'Cerrar',
          { duration: 3000 }
        );
      }
    });
  }

  applyFilter(event: Event): void {

    const filterValue =
      (event.target as HTMLInputElement).value;

    this.dataSource.filter =
      filterValue.trim().toLowerCase();

    this.dataSource.paginator?.firstPage();
  }

  openAddForm(): void {

    this.isEditing = false;
    this.editingProductId = null;

    this.productForm.reset();

    this.showForm = true;
    this.formErrorMessage = null;
  }

  openEditForm(product: Product): void {

    this.isEditing = true;
    this.editingProductId = product.id;

    this.productForm.patchValue({
      codigo: product.codigo,
      nombre: product.nombre,
      marca: product.marca,
      descripcion: product.descripcion,
      precio: product.precio,
      stock: product.stock,
      idCategoria: product.idCategoria ?? product.categoria?.id,
      imagenUrl: product.imagenUrl
    });

    this.showForm = true;
    this.formErrorMessage = null;
  }

  saveProduct(): void {

    this.formErrorMessage = null;

    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    const formValue = this.productForm.getRawValue();

    const productData: ProductDTO = {
      id: this.isEditing
        ? this.editingProductId
        : null,

      codigo: formValue.codigo,
      nombre: formValue.nombre,
      marca: formValue.marca,
      descripcion: formValue.descripcion,
      precio: formValue.precio,
      stock: formValue.stock,
      imagenUrl: formValue.imagenUrl,
      idCategoria: formValue.idCategoria
    };

    let saveObservable: Observable<Product>;

    if (this.isEditing && this.editingProductId !== null) {

      saveObservable =
        this.productService.updateProduct(
          this.editingProductId,
          productData
        );

    } else {

      saveObservable =
        this.productService.createProduct(productData);
    }

    saveObservable.subscribe({

      next: (savedProduct) => {

        this.snackBar.open(
          `Producto "${savedProduct.nombre}" guardado correctamente.`,
          'Cerrar',
          { duration: 3000 }
        );

        this.loadProducts();
        this.cancelForm();
      },

      error: (err: HttpErrorResponse) => {

        this.formErrorMessage =
          err.error?.message
          || 'Error al guardar el producto.';
      }
    });
  }

  deleteProduct(
    id: number,
    nombre: string
  ): void {

    const confirmado = confirm(
      `¿Estás seguro de que quieres eliminar el producto "${nombre}"?`
    );

    if (!confirmado) {
      return;
    }

    this.productService.deleteProduct(id).subscribe({

      next: () => {

        this.snackBar.open(
          'Producto eliminado.',
          'Cerrar',
          { duration: 3000 }
        );

        this.loadProducts();
      },

      error: (err: HttpErrorResponse) => {

        this.snackBar.open(
          err.error?.message
          || 'Error al eliminar el producto.',
          'Cerrar',
          { duration: 4000 }
        );
      }
    });
  }

  cancelForm(): void {

    this.showForm = false;
    this.productForm.reset();

    this.isEditing = false;
    this.editingProductId = null;
    this.formErrorMessage = null;
  }
}
