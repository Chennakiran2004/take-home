export interface RawOpenFDAMetadata {
  brand_name?: string[];
  generic_name?: string[];
  manufacturer_name?: string[];
  product_type?: string[];
  route?: string[];
  substance_name?: string[];
  product_ndc?: string[];
  package_ndc?: string[];
  application_number?: string[];
}

export interface RawFDAItem {
  id: string;
  set_id?: string;
  version?: string;
  effective_time?: string;
  active_ingredient?: string[];
  purpose?: string[];
  indications_and_usage?: string[];
  warnings?: string[];
  do_not_use?: string[];
  ask_doctor?: string[];
  ask_doctor_or_pharmacist?: string[];
  when_using?: string[];
  stop_use?: string[];
  pregnancy_or_breast_feeding?: string[];
  keep_out_of_reach_of_children?: string[];
  dosage_and_administration?: string[];
  inactive_ingredient?: string[];
  openfda?: RawOpenFDAMetadata;
}

export interface RawFDAResponse {
  meta?: {
    disclaimer?: string;
    last_updated?: string;
    results?: {
      skip?: number;
      limit?: number;
      total?: number;
    };
  };
  results?: RawFDAItem[];
  error?: {
    code: string;
    message: string;
  };
}

export type SafetyLevel = 'Safe' | 'Caution' | 'Unsafe' | 'Not specified on label';

export interface SafetyStatus {
  level: SafetyLevel;
  text: string;
}

export interface NormalizedMedicine {
  id: string;
  setId: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  route: string;
  productType: string;
  activeIngredients: string[];
  purpose: string[];
  indications: string[];
  warnings: string[];
  dosage: string[];
  inactiveIngredients: string[];
  
  // Warnings parsed details
  doNotUse: string[];
  askDoctor: string[];
  stopUse: string[];
  
  // Safety matrix (derived)
  safety: {
    pregnancy: SafetyStatus;
    alcohol: SafetyStatus;
    driving: SafetyStatus;
    kidneyLiver: SafetyStatus;
  };
  
  // Indian market bridge mapping
  indianAlternatives: string[];
  isSingleIngredient: boolean;
}
