import { Component, OnInit } from '@angular/core';
import {
  CommonModule,
  CurrencyPipe
} from '@angular/common';

import {
  Router,
  RouterLink
} from '@angular/router';

import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';

import {
  MatSnackBar,
  MatSnackBarModule
} from '@angular/material/snack-bar';

import { CartService } from '../../../services/cart.service';
import { CartItem } from '../../../models/product.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    CurrencyPipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatSnackBarModule
  ],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {

  cartItems$: Observable<CartItem[]>;

  cartSubtotal$: Observable<number>;

  cartItemCount$: Observable<number>;

  constructor(
    public cartService: CartService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {

    this.cartItems$ =
      this.cartService.cart$;

    this.cartSubtotal$ =
      this.cartService.getCartSubtotal();

    this.cartItemCount$ =
      this.cartService.getCartItemCount();
  }

  ngOnInit(): void {

    this.cartService
      .validateCartWithBackend()
      .subscribe({

        next: (response) => {

          if (!response.carritoCompletoValido) {

            console.warn(
              'El carrito contiene productos que requieren revisión.'
            );
          }
        },

        error: (err) => {

          console.error(
            'Error al validar el carrito:',
            err
          );
        }
      });
  }

  updateQuantity(
    item: CartItem,
    event: Event
  ): void {

    const inputElement =
      event.target as HTMLInputElement;

    let newQuantity =
      parseInt(inputElement.value, 10);

    if (
      isNaN(newQuantity)
      || newQuantity < 1
    ) {

      newQuantity = 1;

      inputElement.value =
        newQuantity.toString();
    }

    this.cartService
      .updateItemQuantity(
        item.id,
        newQuantity
      );
  }

  removeItem(
    productId: number
  ): void {

    this.cartService
      .removeItem(productId);

    this.snackBar.open(
      'Producto eliminado del carrito.',
      'Ok',
      { duration: 2000 }
    );
  }

  confirmClearCart(): void {

    const snackBarRef =
      this.snackBar.open(
        '¿Estás seguro de que quieres vaciar el carrito?',
        'Sí, Vaciar',
        { duration: 5000 }
      );

    snackBarRef
      .onAction()
      .subscribe(() => {

        this.cartService.clearCart();

        this.snackBar.open(
          'Carrito vaciado.',
          'Ok',
          { duration: 2000 }
        );
      });
  }

  proceedToCheckout(): void {

    this.cartService
      .validateCartWithBackend()
      .pipe(take(1))
      .subscribe({

        next: (response) => {

          if (!response.carritoCompletoValido) {

            this.snackBar.open(
              'Revisa los productos del carrito antes de continuar.',
              'Cerrar',
              {
                duration: 5000,
                panelClass: [
                  'snackbar-error'
                ]
              }
            );

            return;
          }

          if (
            this.cartService
              .currentCartValue
              .length === 0
          ) {

            this.snackBar.open(
              'Tu carrito está vacío.',
              'Ok',
              { duration: 3000 }
            );

            return;
          }

          this.router.navigate([
            '/checkout'
          ]);
        },

        error: (err) => {

          console.error(
            'Error durante la validación del carrito:',
            err
          );
        }
      });
  }
}
