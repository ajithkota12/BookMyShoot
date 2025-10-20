import { ComponentFixture, TestBed } from '@angular/core/testing';

import { photographerComponent } from './photographer.component';

describe('photographerComponent', () => {
  let component: photographerComponent;
  let fixture: ComponentFixture<photographerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [photographerComponent]
    });
    fixture = TestBed.createComponent(photographerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
