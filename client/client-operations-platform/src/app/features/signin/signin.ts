import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-signin',
  templateUrl: './signin.html',
  styleUrl: './signin.css',
})
export class Signin {
  protected readonly passwordVisible = signal(false);
}
