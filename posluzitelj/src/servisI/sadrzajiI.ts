export interface TMDBSadrzajI {
  naziv_sadrzaja: string;
  opis: string | null;
  tip: string;
  izvor: string;
  putanja: string;
  datum_dodavanja: string;
  javni: number;
  autor_id: number;
}

export interface UploadSadrzajI {
  naziv_sadrzaja: string;
  opis: string | null;
  tip: string;
  izvor: string;
  putanja: string;
  velicina: number | null;
  datum_dodavanja: string;
  javni: number;
  autor_id: number;
}
