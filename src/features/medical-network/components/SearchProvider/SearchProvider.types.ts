export interface ProviderFilterParams {
  ProviderType: string | number | null;
  ProviderName: string;
  Specialty?: string | number | null;
  CityCode?: string | number | null;
  AreaCode?: string | number | null;
  lang: string;
  // StatusID: string;
  // NetworkID: string;
  // SortExpression: string;
}
