const $ = (id) => document.getElementById(id);
const pick = (a, n = 0) => a[(hash($('topic').value) + n) % a.length];
function hash(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
const cap = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase());

function slug(topic) {
  const stop = new Set(['a','an','the','of','in','on','at','and','or','for','to','with','is','my','your']);
  return topic.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w && !stop.has(w));
}

function offline(topic, kind, mood) {
  const T = cap(topic.trim());
  const song = kind === 'song';
  const words = slug(topic);
  const titles = song ? [
    `${T} (Official Music Video)`,
    `${T} | ${cap(mood)} AI Anime Music Video`,
    `We made a song about ${topic.trim()} and it hit different`,
    `${T} - Full Song, Lyrics and Visuals`,
    `${cap(mood)} vibes only: ${T}`,
  ] : [
    `${T} | AI Anime Short Film`,
    `${T} (${cap(mood)} Short Film, Made With AI)`,
    `I made a short film about ${topic.trim()}`,
    `${T} - Official Trailer`,
    `The story of ${topic.trim()} in under 5 minutes`,
  ];
  const lead = song
    ? `${T} is out now. A ${mood} track with an anime-inspired video made with AI.`
    : `${T} is a ${mood} short film made with AI tools, in an anime-inspired style.`;
  const description = [
    lead, '',
    song ? 'Listen with headphones. Tell us your favourite moment in the comments.' : 'Watch to the end. Tell us what scene stayed with you.',
    '', 'Credits',
    song ? 'Music and lyrics: [name]' : 'Story and script: [name]',
    'Visuals: [name]', 'Edit: [name]', '',
    'Links', 'Spotify: [link]', 'Instagram: [link]', '',
    'Subscribe for the next release.',
  ].join('\n');
  const base = [...new Set(words)].slice(0, 4).map((w) => '#' + w);
  const tags = [...base, '#' + mood, song ? '#newmusic' : '#shortfilm', '#animeaesthetic', '#aiart', '#aifilm', '#shorts']
    .filter((v, i, a) => a.indexOf(v) === i).slice(0, 10);
  return { titles, description, hashtags: tags };
}

async function viaApi(topic, kind, mood) {
  const base = $('base').value.replace(/\/$/, '');
  const prompt = `Topic: ${topic}\nType: ${kind === 'song' ? 'song / music video' : 'short film'}\nMood: ${mood}\n` +
    'Return JSON only with keys: titles (5 YouTube titles under 70 characters), description (a short description with a credits and links placeholder block), hashtags (8 to 10 hashtags starting with #).';
  const r = await fetch(base + '/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + $('key').value.trim() },
    body: JSON.stringify({
      model: $('model').value.trim(),
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You write YouTube metadata for an AI film and music studio. Be specific, no clickbait lies.' },
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (!r.ok) throw new Error('API error ' + r.status);
  const j = JSON.parse((await r.json()).choices[0].message.content);
  if (!Array.isArray(j.titles) || typeof j.description !== 'string' || !Array.isArray(j.hashtags)) throw new Error('Unexpected API reply');
  return j;
}

function render(d) {
  $('titles').replaceChildren(...d.titles.map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
  $('desc').textContent = d.description;
  $('tags').textContent = d.hashtags.join(' ');
  $('out').hidden = false;
}

$('f').addEventListener('submit', async (e) => {
  e.preventDefault();
  const topic = $('topic').value.trim();
  if (!topic) return;
  const kind = $('kind').value, mood = $('mood').value;
  $('status').textContent = ''; $('go').disabled = true;
  try {
    if ($('key').value.trim()) {
      $('status').textContent = 'Asking the model...';
      try { render(await viaApi(topic, kind, mood)); $('status').textContent = ''; }
      catch (err) { render(offline(topic, kind, mood)); $('status').textContent = err.message + '. Showing template output instead.'; }
    } else render(offline(topic, kind, mood));
  } finally { $('go').disabled = false; }
});

document.addEventListener('click', (e) => {
  const t = e.target.closest('.copy'); if (!t) return;
  navigator.clipboard.writeText($(t.dataset.t).textContent);
  t.textContent = 'Copied';
  setTimeout(() => (t.textContent = t.dataset.t === 'desc' ? 'Copy description' : 'Copy hashtags'), 1200);
});
