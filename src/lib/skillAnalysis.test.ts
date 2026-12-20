import { describe, expect, it } from 'vitest';
import { suggestedRoles } from './skillAnalysis';
import type { OpenRole } from '../types';

describe('skill gap analysis', () => {
  it('identifies missing requirements without suggesting technologies in the project stack', () => {
    const roles = suggestedRoles('A real-time frontend dashboard with SQL data storage', [' react ', 'PostgreSQL'], []);
    const skills = roles.flatMap((role) => role.skillsNeeded);
    expect(skills).toContain('WebSockets');
    expect(skills).toContain('API design');
    expect(skills).not.toContain('React');
    expect(skills).not.toContain('PostgreSQL');
  });

  it('avoids duplicating skills already included in an open role', () => {
    const existing: OpenRole = {
      id: 'security', roleName: 'Security specialist',
      description: 'Build login', skillsNeeded: ['Authentication', 'security'], status: 'open',
    };
    expect(suggestedRoles('Authentication and login', [], [existing])).toEqual([]);
  });

  it('does not invent requirements for a description with no technical signals', () => {
    expect(suggestedRoles('A project for students', [], [])).toEqual([]);
  });
});
