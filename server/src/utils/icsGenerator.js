const formatIcsDate = (dateObj) => {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    dateObj.getUTCFullYear() +
    pad(dateObj.getUTCMonth() + 1) +
    pad(dateObj.getUTCDate()) +
    'T' +
    pad(dateObj.getUTCHours()) +
    pad(dateObj.getUTCMinutes()) +
    pad(dateObj.getUTCSeconds()) +
    'Z'
  );
};

const combineDateAndTime = (dateValue, timeString) => {
  const base = new Date(dateValue);
  const [hoursStr, minutesStr] = String(timeString || '10:00').split(':');
  const hours = parseInt(hoursStr, 10) || 10;
  const minutes = parseInt(minutesStr, 10) || 0;
  base.setHours(hours, minutes, 0, 0);
  return base;
};

const generateInterviewIcs = ({ interview, jobTitle, companyName }) => {
  const start = combineDateAndTime(interview.date, interview.time);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const now = new Date();
  const uid = `interview-${interview._id}@hiresphere`;
  const summary = `Interview: ${jobTitle} at ${companyName} (${interview.roundName})`;
  const description = [
    `Round: ${interview.roundName} (Round ${interview.roundNumber})`,
    `Interviewer: ${interview.interviewerName}`,
    `Type: ${interview.interviewType}`,
    `Location/Link: ${interview.meetingLink}`,
    interview.notes ? `Notes: ${interview.notes}` : ''
  ]
    .filter(Boolean)
    .join('\\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HireSphere ATS//Interview Scheduler//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatIcsDate(now)}`,
    `DTSTART:${formatIcsDate(start)}`,
    `DTEND:${formatIcsDate(end)}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${interview.meetingLink}`,
    `STATUS:${interview.status === 'Cancelled' ? 'CANCELLED' : 'CONFIRMED'}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ];

  return lines.join('\r\n');
};

const buildGoogleCalendarUrl = ({ interview, jobTitle, companyName }) => {
  const start = combineDateAndTime(interview.date, interview.time);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Interview: ${jobTitle} at ${companyName} (${interview.roundName})`,
    dates: `${formatIcsDate(start)}/${formatIcsDate(end)}`,
    details: `Interviewer: ${interview.interviewerName}\nType: ${interview.interviewType}\n${interview.notes || ''}`,
    location: interview.meetingLink || ''
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

module.exports = { generateInterviewIcs, buildGoogleCalendarUrl };
