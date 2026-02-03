import { Routes } from '@angular/router';
import { HomePage } from './home-page/home-page';
import { Dokumentacija } from './dokumentacija/dokumentacija';
import { Prijava } from './prijava/prijava';
import { Registracija } from './registracija/registracija';
import { FilmoviPretrazivanje } from './filmovi-pretrazivanje/filmovi-pretrazivanje';
import { MojeKolekcije } from './moje-kolekcije/moje-kolekcije';
import { Moderator } from './moderator/moderator';
import { KolekcijaDetalji } from './kolekcija-detalji/kolekcija-detalji';
import { UploadSadrzajaComponent } from './upload-sadrzaja/upload-sadrzaja';

export const routes: Routes = [
  { path: '', redirectTo: 'pocetna', pathMatch: 'full' },
  { path: 'pocetna', component: HomePage },
  { path: 'dokumentacija', component: Dokumentacija },
  { path: 'prijava', component: Prijava },
  { path: 'registracija', component: Registracija },
  { path: 'filmoviPretrazivanje', component: FilmoviPretrazivanje },
  { path: 'mojeKolekcije', component: MojeKolekcije },
  { path: 'moderator', component: Moderator },
  { path: 'kolekcija/:id', component: KolekcijaDetalji },
  { path: 'kolekcija/:id/upload', component: UploadSadrzajaComponent },
];
