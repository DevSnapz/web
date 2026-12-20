import { supabase } from './supabase';
import type { OpenRole } from '../types';

export interface SkillSuggestion {
  roleName: string;
  skillsNeeded: string[];
  description: string;
}

const SKILLS: Array<{ terms: RegExp; role: string; skills: string[] }> = [
  { terms: /\b(frontend|web app|dashboard|interface|responsive)\b/i, role: 'Frontend development', skills: ['React', 'CSS', 'Accessibility'] },
  { terms: /\b(database|data storage|persistence|sql|backend)\b/i, role: 'Backend development', skills: ['PostgreSQL', 'API design'] },
  { terms: /\b(authentication|login|authorization|accounts)\b/i, role: 'Identity and security', skills: ['Authentication', 'Security'] },
  { terms: /\b(machine learning|deep learning|computer vision|neural|ai model|llm)\b/i, role: 'Machine learning', skills: ['Python', 'Machine Learning', 'Model Evaluation'] },
  { terms: /\b(iot|sensor|embedded|esp32|telemetry|microcontroller)\b/i, role: 'Embedded systems', skills: ['Embedded C++', 'MQTT'] },
  { terms: /\b(mobile|android|ios)\b/i, role: 'Mobile development', skills: ['Mobile Development', 'UI/UX'] },
  { terms: /\b(deploy|deployment|hosting|cloud|production)\b/i, role: 'Infrastructure', skills: ['CI/CD', 'Cloud Deployment'] },
  { terms: /\b(real-time|realtime|websocket|collaboration|synchronization)\b/i, role: 'Real-time systems', skills: ['WebSockets', 'Distributed Systems'] },
  { terms: /\b(test|testing|quality|reliability)\b/i, role: 'Quality assurance', skills: ['Automated Testing'] },
  { terms: /\b(design|prototype|usability|user experience)\b/i, role: 'Product design', skills: ['UI/UX', 'Figma'] },
];

const normalize = (skill: string) => skill.trim().toLowerCase();

export function suggestedRoles(
  text: string, stack: string[], roles: OpenRole[]
): SkillSuggestion[] {
  const covered = new Set([...stack, ...roles.flatMap((role) => role.skillsNeeded)].map(normalize));
  return SKILLS.flatMap(({ terms, role, skills }) => {
    if (!terms.test(text)) return [];
    const missing = skills.filter((skill) => !covered.has(normalize(skill)));
    if (!missing.length) return [];
    missing.forEach((skill) => covered.add(normalize(skill)));
    return [{ roleName: role, skillsNeeded: missing, description: 'Suggested from project requirements. Help build and review ' + missing.join(', ') + '.' }];
  });
}

export async function analyzeProjectSkills(
  text: string, stack: string[], roles: OpenRole[]
): Promise<{ suggestions: SkillSuggestion[]; source: 'ai' | 'rules' }> {
  const fallback = { suggestions: suggestedRoles(text, stack, roles), source: 'rules' as const };
  if (!supabase) return fallback;
  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return fallback;
    const response = await fetch('/api/skill-analysis', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + data.session.access_token },
      body: JSON.stringify({ description: text.slice(0, 5000), stack: [...stack, ...roles.flatMap((role) => role.skillsNeeded)] }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return fallback;
    const { roles: raw } = await response.json();
    if (!Array.isArray(raw)) return fallback;
    const covered = new Set([...stack, ...roles.flatMap((role) => role.skillsNeeded)].map(normalize));
    const names = new Set(roles.map((role) => normalize(role.roleName)));
    const suggestions: SkillSuggestion[] = [];
    for (const item of raw.slice(0, 5)) {
      if (typeof item?.roleName !== 'string' || typeof item.description !== 'string' || !Array.isArray(item.skillsNeeded)) continue;
      const roleName = item.roleName.trim().slice(0, 120);
      if (!roleName || names.has(normalize(roleName))) continue;
      const skillsNeeded: string[] = [];
      for (const value of item.skillsNeeded.slice(0, 10)) {
        if (typeof value !== 'string') continue;
        const skill = value.trim().slice(0, 100);
        if (!skill || covered.has(normalize(skill))) continue;
        covered.add(normalize(skill));
        skillsNeeded.push(skill);
      }
      if (!skillsNeeded.length) continue;
      names.add(normalize(roleName));
      suggestions.push({ roleName, skillsNeeded, description: item.description.slice(0, 500) });
    }
    return { suggestions, source: 'ai' };
  } catch {
    return fallback;
  }
}
