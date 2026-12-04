const calculateProfileCompletion = (profile) => {
  if (!profile) return 0;

  let score = 0;
  // Personal details: 20%
  if (profile.phone && profile.location) score += 10;
  else if (profile.phone || profile.location) score += 5;

  if (profile.headline && profile.bio) score += 10;
  else if (profile.headline || profile.bio) score += 5;

  // Profile picture: 10%
  if (profile.profilePicture) score += 10;

  // Education: 15%
  if (Array.isArray(profile.education) && profile.education.length > 0) score += 15;

  // Skills: 15%
  if (Array.isArray(profile.skills) && profile.skills.length >= 3) score += 15;
  else if (Array.isArray(profile.skills) && profile.skills.length > 0) score += 8;

  // Work experience or Projects: 15%
  if (
    (Array.isArray(profile.experience) && profile.experience.length > 0) ||
    (Array.isArray(profile.projects) && profile.projects.length > 0)
  ) {
    score += 15;
  }

  // Resume uploaded: 15%
  if (profile.resume && profile.resume.path) score += 15;

  // Profile links (LinkedIn or GitHub): 10%
  if (profile.profileLinks && (profile.profileLinks.linkedin || profile.profileLinks.github)) {
    score += 10;
  }

  return Math.min(100, Math.round(score));
};

module.exports = { calculateProfileCompletion };
