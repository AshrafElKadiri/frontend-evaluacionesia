import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnviosDocenteComponent } from './envios-docente.component';

describe('EnviosDocenteComponent', () => {
  let component: EnviosDocenteComponent;
  let fixture: ComponentFixture<EnviosDocenteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnviosDocenteComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnviosDocenteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
