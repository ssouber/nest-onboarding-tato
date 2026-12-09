export class CreateMedicationDto {
  readonly name: string;
  readonly rxcui?: string;
  readonly dosage: string;
  readonly frequency_hours: number;
  readonly starts_on: string;
  readonly ends_on?: string;

  constructor(data: {
    name: string;
    rxcui?: string;
    dosage: string;
    frequency_hours: number;
    starts_on: string;
    ends_on?: string;
  }) {
    this.name = data.name;
    this.rxcui = data.rxcui;
    this.dosage = data.dosage;
    this.frequency_hours = data.frequency_hours;
    this.starts_on = data.starts_on;
    this.ends_on = data.ends_on;
  }
}
