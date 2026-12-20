import { Component, input } from '@angular/core';
import { TestimonialItem } from '../models/domain.models';

@Component({
  selector: 'malla-testimonial-card',
  standalone: true,
  templateUrl: './testimonial-card.component.html',
})
export class TestimonialCardComponent {
  readonly testimonial = input.required<TestimonialItem>();
}
