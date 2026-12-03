const london = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const day = 86400000;
let cache;
function londonKickoff(date,time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const nominal = Date.parse(date + 'T' + time + ':00Z');
  if (!Number.isFinite(nominal)) return null;
  const parts = Object.fromEntries(london.formatToParts(nominal).map(p => [p.type,p.value]));
  const shown = Date.parse(parts.year + '-' + parts.month + '-' + parts.day + 'T' + parts.hour + ':' + parts.minute + ':00Z');
  return new Date(nominal * 2 - shown).toISOString();
}
async function upcoming() {
  const now = new Date();
  const year = now.getUTCFullYear() - (now.getUTCMonth() < 6 ? 1 : 0);
  if (!cache || cache.year !== year || cache.expires < Date.now()) {
    const season = year + '-' + String(year + 1).slice(-2);
    const response = await fetch('https://raw.githubusercontent.com/openfootball/football.json/master/' + season + '/en.1.json',{signal:AbortSignal.timeout(8000)});
    if (!response.ok) throw new Error('Fixture feed is temporarily unavailable.');
    const {matches} = await response.json();
    if (!Array.isArray(matches)) throw new Error('Fixture feed is temporarily unavailable.');
    cache = {year,expires:Date.now()+300000,matches};
  }
  return cache.matches.flatMap(m => {
    const kickoff = londonKickoff(m.date,m.time);
    const stamp = Date.parse(kickoff);
    if (!kickoff || stamp < now.getTime() || stamp > now.getTime()+14*day || m.score?.ft || !m.team1 || !m.team2) return [];
    const id = [m.round,m.team1,m.team2].join('|').toLowerCase().replace(/[^a-z0-9|]+/g,'-');
    return [{id,home:m.team1,away:m.team2,kickoff}];
  }).sort((a,b) => a.kickoff.localeCompare(b.kickoff));
}
const json = (data,status=200) => Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const error = (message,status) => json({error:message},status);
export default {
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (request.method !== 'GET') return error('Endpoint not found.',404);
    if (path === '/') return new Response(HTML,{headers:{'Content-Type':'text/html; charset=utf-8'}});
    if (path !== '/api/fixtures') return error('Endpoint not found.',404);
    try {
      return json(await upcoming());
    } catch (problem) {
      console.error(problem.message);
      return error('Could not load fixtures right now. Try again shortly.',503);
    }
  }
};
