export interface RxNormCandidate {
  rxcui: string;
  rxaui: string;
  score: string;
  rank: string;
  name?: string;
  source: string;
}

export interface RxNormApproximateTermResponse {
  approximateGroup?: {
    inputTerm: string | null;
    candidate?: RxNormCandidate[];
  };
}

export interface RxNormDrug {
  rxcui: string;
  name: string;
}
