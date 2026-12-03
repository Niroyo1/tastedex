export interface IgdbExternalGame {
  id: number;
  game: number;
  uid: string;
  category: number;
}

export interface IgdbCompany {
  id: number;
  name: string;
  country?: number;
}

export interface IgdbInvolvedCompany {
  id: number;
  developer: boolean;
  publisher: boolean;
  company: IgdbCompany;
}

export interface IgdbGame {
  id: number;
  name: string;
  involved_companies?: IgdbInvolvedCompany[];
}