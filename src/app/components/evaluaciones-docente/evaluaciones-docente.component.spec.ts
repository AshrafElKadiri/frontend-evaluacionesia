import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluacionesDocenteComponent } from './evaluaciones-docente.component';

describe('EvaluacionesDocenteComponent', () => {
  let component: EvaluacionesDocenteComponent;
  let fixture: ComponentFixture<EvaluacionesDocenteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EvaluacionesDocenteComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EvaluacionesDocenteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
