export class CreateMedicationDto {
  readonly name: string;
  readonly rxcui: string | null;
  readonly dosage: string;
  readonly frequency_hours: number;
  readonly starts_on: string;
  readonly ends_on: string | null;

  constructor(data: {
    name: string;
    rxcui?: string | null;
    dosage: string;
    frequency_hours: number;
    starts_on: string;
    ends_on?: string | null;
  }) {
    this.name = data.name;
    this.rxcui = data.rxcui ?? null;
    this.dosage = data.dosage;
    this.frequency_hours = data.frequency_hours;
    this.starts_on = data.starts_on;
    this.ends_on = data.ends_on ?? null;
  }
}
