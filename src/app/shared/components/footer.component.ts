import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'malla-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.component.html',
})
export class FooterComponent {}
