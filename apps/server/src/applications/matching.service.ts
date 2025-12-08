import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Application } from './application.entity';
import { Organization } from './organization.entity';

interface OrganizationScore {
  organization: Organization;
  score: number;
}

@Injectable()
export class MatchingService {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
  ) {}

  /**
   * Match application to appropriate organizations
   * Returns organizations sorted by match score (highest first)
   */
  async matchApplication(application: Application): Promise<Organization[]> {
    // Get all active organizations
    const organizations = await this.organizationRepository.find({
      where: { isActive: true }
    });

    // Score each organization
    const scores: OrganizationScore[] = organizations.map(org => ({
      organization: org,
      score: this.scoreOrganization(application, org)
    }));

    // Filter out organizations with score 0 (no match)
    // Sort by score descending
    const matches = scores
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(s => s.organization);

    return matches;
  }

  /**
   * Score organization for application
   * Higher score = better match
   * Returns 0 if organization cannot serve this application
   */
  scoreOrganization(application: Application, organization: Organization): number {
    let score = 0;

    // Income check (hard requirement if maxIncome is set)
    if (organization.maxIncome && application.annualIncome > organization.maxIncome) {
      return 0; // Cannot serve this income level
    }

    // Base score for being active
    score += 10;

    // Service type matching
    if (organization.serviceTypes && organization.serviceTypes.length > 0) {
      const extractedTypes = this.extractServiceTypes(application.repairDescription);
      const matchingTypes = extractedTypes.filter(type =>
        organization.serviceTypes.some(orgType =>
          orgType.toLowerCase().includes(type.toLowerCase())
        )
      );
      score += matchingTypes.length * 5;
    }

    // Service area matching (basic string matching)
    if (organization.serviceArea) {
      const serviceAreaLower = organization.serviceArea.toLowerCase();
      const cityLower = application.city.toLowerCase();
      const stateLower = application.state.toLowerCase();

      if (serviceAreaLower.includes(cityLower) ||
          serviceAreaLower.includes(stateLower) ||
          cityLower.includes(serviceAreaLower)) {
        score += 15;
      }
    }

    return score;
  }

  /**
   * Extract service types from repair description
   * Returns array of keywords
   */
  extractServiceTypes(description: string): string[] {
    const descLower = description.toLowerCase();
    const types: string[] = [];

    // Define keyword mappings
    const keywords = {
      'accessibility': ['ramp', 'wheelchair', 'accessible', 'accessibility', 'mobility', 'walker'],
      'bathroom': ['bathroom', 'shower', 'toilet', 'bath', 'tub'],
      'electrical': ['electrical', 'electric', 'wiring', 'outlet', 'light', 'lighting'],
      'heating': ['heating', 'hvac', 'furnace', 'heat', 'air conditioning', 'ac'],
      'plumbing': ['plumbing', 'plumber', 'pipe', 'leak', 'water', 'drain', 'faucet'],
      'roof': ['roof', 'roofing', 'shingle', 'gutter'],
      'structural': ['structural', 'foundation', 'floor', 'wall', 'door', 'window'],
      'safety': ['safety', 'handrail', 'grab bar', 'smoke detector', 'carbon monoxide']
    };

    // Check for each keyword category
    for (const [type, words] of Object.entries(keywords)) {
      if (words.some(word => descLower.includes(word))) {
        types.push(type);
      }
    }

    return types;
  }
}
