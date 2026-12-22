export class SearchDrugsDto {
  readonly name: string;

  constructor(data: { name: string }) {
    this.name = data.name;
  }
}
