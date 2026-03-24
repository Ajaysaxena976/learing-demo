import { SkillSearchRepository } from '../../infrastructure/search/SkillSearchRepository';

export class SearchSkillsHandler {

  constructor(private readonly searchRepo: SkillSearchRepository) {}

  async execute(search?: string) {
    return this.searchRepo.searchSkills(search);
  }
}
