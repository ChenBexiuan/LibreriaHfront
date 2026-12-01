import { Component, OnInit } from '@angular/core';

import {
  CommonModule,
  CurrencyPipe,
  UpperCasePipe
} from '@angular/common';

import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import {
  Observable,
  Subject,
  of
} from 'rxjs';

import {
  switchMap,
  debounceTime,
  distinctUntilChanged,
  catchError
} from 'rxjs/operators';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';

import { ProductService } from '../../../services/product.service';
import { CartService } from '../../../services/cart.service';
import { CategoryService } from '../../../services/category.service';

import {
  Product,
  ProductoMasVendidoDTO
} from '../../../models/product.model';

import { Category } from '../../../models/category.model';

@Component({
  selector: 'app-product-list',
  standalone: true,

  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    CurrencyPipe,
    MatToolbarModule,
    UpperCasePipe
  ],

  templateUrl: './product-list.component.html',

  styleUrls: [
    './product-list.component.css'
  ]
})
export class ProductListComponent implements OnInit {

  products$: Observable<Product[]> | null = null;

  categories$: Observable<Category[]> | null = null;

  topSellingProducts$:
    Observable<ProductoMasVendidoDTO[]> | null = null;

  errorMessage: string | null = null;

  searchTerm = '';

  private searchSubject =
    new Subject<string>();

  constructor(
    private productService: ProductService,
    private activatedRoute: ActivatedRoute,
    private cartService: CartService,
    private categoryService: CategoryService,
    private router: Router
  ) {}

  ngOnInit(): void {

    this.loadCategories();

    this.setupProductLoading();

    this.setupSearch();

    this.loadTopSellingProducts();
  }

  loadCategories(): void {

    this.categories$ =
      this.categoryService
        .getAllCategories()
        .pipe(

          catchError(error => {

            console.error(
              'Error al cargar categorías:',
              error
            );

            return of([]);
          })
        );
  }

  setupProductLoading(): void {

    this.activatedRoute
      .queryParamMap
      .pipe(

        switchMap(queryParams => {

          const searchTermFromQuery =
            queryParams.get('search');

          if (searchTermFromQuery) {

            this.searchTerm =
              searchTermFromQuery;

            return this.productService
              .searchProducts(
                searchTermFromQuery
              );
          }

          return this.activatedRoute
            .paramMap
            .pipe(

              switchMap(params => {

                const categoryId =
                  params.get(
                    'categoryId'
                  );

                if (categoryId) {

                  return this.productService
                    .getProductsByCategory(
                      parseInt(
                        categoryId,
                        10
                      )
                    );
                }

                return this.productService
                  .getAllProducts();
              })
            );
        })

      )
      .subscribe(
        this.handleProductResponse()
      );
  }

  setupSearch(): void {

    this.searchSubject
      .pipe(

        debounceTime(300),

        distinctUntilChanged(),

        switchMap(term => {

          const cleanTerm =
            term.trim();

          this.router.navigate(
            [],
            {
              relativeTo:
                this.activatedRoute,

              queryParams: {
                search:
                  cleanTerm || null
              },

              queryParamsHandling:
                'merge'
            }
          );

          if (!cleanTerm) {

            return this.productService
              .getAllProducts();
          }

          return this.productService
            .searchProducts(
              cleanTerm
            );
        })

      )
      .subscribe(
        this.handleProductResponse()
      );
  }

  private handleProductResponse() {

    return {

      next: (
        products: Product[]
      ) => {

        this.products$ =
          of(products);

        this.errorMessage =
          null;
      },

      error: () => {

        this.errorMessage =
          'No se pudieron cargar los productos.';

        this.products$ =
          of([]);
      }
    };
  }

  loadProducts(): void {

    this.errorMessage =
      null;

    this.productService
      .getAllProducts()
      .subscribe(
        this.handleProductResponse()
      );
  }

  onSearchTermChange(): void {

    this.searchSubject.next(
      this.searchTerm
    );
  }

  executeSearch(): void {

    this.searchSubject.next(
      this.searchTerm
    );
  }

  addToCart(
    product: Product
  ): void {

    this.cartService
      .addToCart(product)
      .subscribe({

        error: (
          err
        ) => {

          console.error(
            'Error al añadir producto al carrito:',
            err
          );
        }
      });
  }

  loadTopSellingProducts(): void {

    this.topSellingProducts$ =
      this.productService
        .getTopSellingProducts(5)
        .pipe(

          catchError(
            error => {

              console.error(
                'Error al cargar los productos más vendidos:',
                error
              );

              return of([]);
            }
          )
        );
  }

  viewProductDetail(
    productId: number
  ): void {

    this.router.navigate([
      '/productos',
      productId
    ]);
  }

  /*
   * Después de cambiar de categoría
   * bajamos suavemente hasta el
   * listado de productos.
   */
  scrollToProducts(): void {

    setTimeout(
      () => {

        const productsSection =
          document.getElementById(
            'products-section'
          );

        if (productsSection) {

          productsSection
            .scrollIntoView({
              behavior: 'smooth',
              block: 'start'
            });
        }

      },
      200
    );
  }
}
