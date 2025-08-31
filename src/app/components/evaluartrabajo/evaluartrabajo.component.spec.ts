import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluartrabajoComponent } from './evaluartrabajo.component';

describe('EvaluartrabajoComponent', () => {
  let component: EvaluartrabajoComponent;
  let fixture: ComponentFixture<EvaluartrabajoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EvaluartrabajoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EvaluartrabajoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
