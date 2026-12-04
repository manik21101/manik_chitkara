/**
 * Calculates transparent skill-overlap match percentage between candidate skills and job requiredSkills.
 * Note: Per specification, this score is strictly informational and must not be presented as an objective hiring decision.
 */
const calculateJobMatch = (candidateSkills = [], requiredSkills = []) => {
  const normalizedCandidate = new Set(
    (candidateSkills || []).map((s) => String(s).trim().toLowerCase()).filter(Boolean)
  );
  const cleanRequired = (requiredSkills || [])
    .map((s) => String(s).trim())
    .filter(Boolean);

  if (cleanRequired.length === 0) {
    return {
      matchPercentage: 0,
      matchedSkills: [],
      missingSkills: [],
      disclaimer:
        'Skill match is a transparent keyword comparison for reference only and is not an objective hiring decision.'
    };
  }

  const matchedSkills = [];
  const missingSkills = [];

  for (const reqSkill of cleanRequired) {
    const key = reqSkill.toLowerCase();
    if (normalizedCandidate.has(key)) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  }

  const matchPercentage = Math.round((matchedSkills.length / cleanRequired.length) * 100);

  return {
    matchPercentage,
    matchedSkills,
    missingSkills,
    disclaimer:
      'Skill match is a transparent keyword comparison for reference only and is not an objective hiring decision.'
  };
};

module.exports = { calculateJobMatch };
