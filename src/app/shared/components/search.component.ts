import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'malla-search',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './search.component.html',
})
export class SearchComponent {
  readonly query = input<string>('');
  readonly placeholder = input<string>('Search...');
  readonly searchChange = output<string>();

  protected onValueChange(value: string): void {
    this.searchChange.emit(value);
  }
}
