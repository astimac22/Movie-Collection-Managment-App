export interface KolekcijaI {
  kolekcija_id: number;
  naziv_kolekcije: string;
  opis: string;
  javna: number;
  putanja_istaknute_slike: string;
  datum_kreiranja: Date;
  moderator_id: number | null;
}
