export class ListMedicationDto {
  readonly page: number;
  readonly perPage: number;

  constructor(data: { page: number; perPage: number }) {
    this.page = data.page;
    this.perPage = data.perPage;
  }
}
