import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Viacep } from '../../_services/viacep.service';
import { debounceTime } from 'rxjs';

@Component({
  selector: 'app-formulario',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './formulario.html',
  styleUrl: './formulario.scss',
})

export class Formulario implements OnInit {

  form: FormGroup = new FormGroup({});

  loading = false;
  sucesso = false;
  erroCep = false;

  constructor(private fb: FormBuilder, private viacepService: Viacep) { }

  ngOnInit(): void {
    this.initializeForm();
    this.observePreenchimentoCep();
  }

  initializeForm() {
    this.form = this.fb.group({
      cep: ['', [Validators.required, Validators.minLength(8)]],
      logradouro: [{ value: '', disabled: true }, Validators.required],
      bairro: [{ value: '', disabled: true }, Validators.required],
      cidade: [{ value: '', disabled: true }, Validators.required],
      estado: [{ value: '', disabled: true }, Validators.required],
      ibge: [{ value: '', disabled: true }, Validators.required],
    })
  }

  onCepBlur() {
    const cep = this.form.get('cep')?.value;

    if (cep && cep.length === 8) {
      this.buscarCep();
    }
  }

  observePreenchimentoCep() {
    this.form.get('cep')?.valueChanges
      .pipe(debounceTime(400))
      .subscribe(value => {
        if (value?.length === 8) {
          this.buscarCep();
        }
      });
  }


  buscarCep() {
    const cep = this.form.get('cep')?.value;

    this.loading = true;
    this.erroCep = false;

    this.viacepService.getEnderecoByCep(cep).subscribe({
      next: (response) => {
        this.loading = false;

        if (!response || response.erro) {
          this.erroCep = true;

          this.form.patchValue({
            logradouro: '',
            bairro: '',
            cidade: '',
            estado: '',
            ibge: '',
          });

          this.form.get('logradouro')?.disable();
          this.form.get('bairro')?.disable();
          this.form.get('cidade')?.disable();
          this.form.get('estado')?.disable();
          this.form.get('ibge')?.disable();

          return;
        }

        this.form.patchValue({
          logradouro: response.logradouro,
          bairro: response.bairro,
          cidade: response.localidade,
          estado: response.uf,
          ibge: response.ibge,
        });

        this.form.get('logradouro')?.enable();
        this.form.get('bairro')?.enable();
        this.form.get('cidade')?.enable();
        this.form.get('estado')?.enable();
        this.form.get('ibge')?.enable();
      },

      error: () => {
        this.loading = false;
        this.erroCep = true;
      }
    });
  }

  onSubmit() {
    if (this.form.valid) {
      this.sucesso = true;

      setTimeout(() => {
        this.sucesso = false;
      }, 3000);

      this.form.reset();

      this.form.get('logradouro')?.disable();
      this.form.get('bairro')?.disable();
      this.form.get('cidade')?.disable();
      this.form.get('estado')?.disable();
      this.form.get('ibge')?.disable();
    }
  }
}
