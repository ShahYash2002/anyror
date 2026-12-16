export interface Taluka {
  code: string;
  name: string;
}

export interface Village {
  code: string;
  name: string;
}

export interface LocationData {
  district: string;
  district_name: string;
  talukas: Taluka[];
  villages: Record<string, Village[]>;
}
