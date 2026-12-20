import { Component, input } from '@angular/core';

export interface DataTableColumn {
  key: string;
  label: string;
}

@Component({
  selector: 'malla-data-table',
  standalone: true,
  templateUrl: './data-table.component.html',
})
export class DataTableComponent {
  readonly columns = input.required<DataTableColumn[]>();
  readonly empty = input<boolean>(false);
  readonly emptyMessage = input<string>('No records found.');
}
