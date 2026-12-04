const fs = require('fs');
const pdfParse = require('pdf-parse');

const KNOWN_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'React.js', 'Redux', 'Redux Toolkit', 'Node.js',
  'Express', 'Express.js', 'MongoDB', 'Mongoose', 'HTML5', 'CSS3', 'Tailwind CSS',
  'Bootstrap', 'Python', 'Java', 'C++', 'SQL', 'PostgreSQL', 'MySQL', 'Git', 'GitHub',
  'REST API', 'JWT', 'Docker', 'AWS', 'Socket.IO', 'Postman', 'Next.js', 'GraphQL'
];

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseResumePdf = async (filePath) => {
  const dataBuffer = fs.readFileSync(filePath);
  const parsed = await pdfParse(dataBuffer);
  const rawText = (parsed.text || '').replace(/\r/g, '\n');
  const lines = rawText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  // Extract email
  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : '';

  // Extract phone
  const phoneMatch = rawText.match(/(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3}\)?[\s-]?)?\d{3}[\s-]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0].trim() : '';

  // Extract likely candidate name (first non-empty line without email/http/phone/section title)
  const ignoredHeadings = /^(resume|curriculum vitae|cv|profile|summary|contact)$/i;
  let name = '';
  for (const line of lines.slice(0, 6)) {
    if (
      !line.includes('@') &&
      !line.toLowerCase().includes('http') &&
      !ignoredHeadings.test(line) &&
      line.length >= 2 &&
      line.length <= 60 &&
      !/\d{5,}/.test(line)
    ) {
      name = line;
      break;
    }
  }

  // Extract LinkedIn and GitHub URLs
  const linkedinMatch = rawText.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[^\s)]+/i);
  const githubMatch = rawText.match(/https?:\/\/(?:www\.)?github\.com\/[^\s)]+/i);

  // Extract matching known skills
  const skills = [];
  for (const skill of KNOWN_SKILLS) {
    const pattern = new RegExp(`(^|[^a-zA-Z0-9])${escapeRegex(skill)}([^a-zA-Z0-9]|$)`, 'i');
    if (pattern.test(rawText)) {
      skills.push(skill);
    }
  }

  // Extract experience lines near an "Experience" heading
  const experienceSnippets = [];
  const expIndex = lines.findIndex((l) => /^(work\s+)?experience$/i.test(l));
  if (expIndex !== -1) {
    for (let i = expIndex + 1; i < Math.min(lines.length, expIndex + 10); i += 1) {
      if (/^(education|skills|projects|certifications|achievements)$/i.test(lines[i])) {
        break;
      }
      experienceSnippets.push(lines[i]);
    }
  }

  return {
    name,
    email,
    phone,
    skills,
    profileLinks: {
      linkedin: linkedinMatch ? linkedinMatch[0] : '',
      github: githubMatch ? githubMatch[0] : ''
    },
    experienceSummary: experienceSnippets.join(' | '),
    rawPreview: lines.slice(0, 20).join('\n')
  };
};

module.exports = { parseResumePdf };
