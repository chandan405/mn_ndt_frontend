import { Component, input, output } from '@angular/core';

@Component({
  selector: 'malla-pagination',
  standalone: true,
  templateUrl: './pagination.component.html',
})
export class PaginationComponent {
  readonly page = input<number>(1);
  readonly totalPages = input<number>(1);
  readonly total = input<number>(0);
  readonly pageChange = output<number>();
}
