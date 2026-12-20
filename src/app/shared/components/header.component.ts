import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NavigationComponent, PUBLIC_NAV_ITEMS } from './navigation.component';

@Component({
  selector: 'malla-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NavigationComponent],
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  protected readonly mobileOpen = signal(false);
  protected readonly navItems = PUBLIC_NAV_ITEMS;
}
