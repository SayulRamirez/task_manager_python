import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContentModule } from './content-module';

describe('ContentModule', () => {
  let component: ContentModule;
  let fixture: ComponentFixture<ContentModule>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContentModule],
    }).compileComponents();

    fixture = TestBed.createComponent(ContentModule);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
