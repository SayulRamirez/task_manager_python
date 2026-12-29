import { Component, signal } from '@angular/core';
import { Sidebar } from '../sidebar/sidebar';
import { ToolBar } from '../tool-bar/tool-bar';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [Sidebar, ToolBar, RouterOutlet], 
  selector: 'app-content-module',
  styleUrl: './content-module.css',
  templateUrl: './content-module.html',
})
export class ContentModule {

  isSidebarExpanded = signal<boolean>(true);

  toggleSidebar() {
    this.isSidebarExpanded.update(v => !v);
  }
}
