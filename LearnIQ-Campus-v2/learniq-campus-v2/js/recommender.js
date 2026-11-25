/* ==========================================================================
   Recommendation + matching engines (transparent rules, NOT machine learning)
   ========================================================================== */

/* ---------- Quiz mastery per topic ------------------------------------------ */
function topicMastery(progress, resources) {
  const result = {};
  progress.forEach(p => {
    const resource = resources.find(r => r.id === p.resource_id);
    if (!resource || !p.quiz_total) return;
    const t = result[resource.topic] = result[resource.topic] || { correct: 0, total: 0 };
    t.correct += p.quiz_correct;
    t.total   += p.quiz_total;
  });
  return result;
}

function ratingOf(resourceId, reviews) {
  const list = reviews.filter(r => r.resource_id === resourceId);
  return { count: list.length, avg: list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0 };
}

/* ---------- Continue watching ------------------------------------------------ */
function continueWatching({ resources, progress }) {
  return progress
    .filter(p => p.position_sec > 5 && !p.completed)
    .sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || ""))
    .map(p => ({ resource: resources.find(r => r.id === p.resource_id), progress: p }))
    .filter(x => x.resource && x.resource.resource_type === "video");
}

/* ---------- Ranked recommendations ------------------------------------------- */
// Eight factors between 0 and 1, combined with CONFIG.WEIGHTS. Each result explains itself.
function recommend({ user, resources, progress, reviews }) {
  const mastery   = topicMastery(progress, resources);
  const completed = new Set(progress.filter(p => p.completed).map(p => p.resource_id));
  const W         = CONFIG.WEIGHTS;
  const totalW    = Object.values(W).reduce((a, b) => a + b, 0);
  const maxViews  = Math.max(1, ...resources.map(r => r.views));

  return resources
    .filter(r => r.uploader_id !== user.id)
    .map(resource => {
      const m        = mastery[resource.topic];
      const rating   = ratingOf(resource.id, reviews);
      const semGap   = Math.abs(resource.semester - user.semester);
      const interest = user.interests.length ? (user.interests.includes(resource.subject) ? 1 : 0.3) : 0.5;

      const factors = {
        dept:       resource.department_id === user.department_id ? 1 : 0.4,
        semester:   semGap === 0 ? 1 : semGap === 1 ? 0.5 : 0.2,
        interest,
        topic:      completed.has(resource.id) ? 0.1 : (m && m.total >= 2 ? 1 - m.correct / m.total : 0.5),
        level:      1 - Math.abs(resource.level - user.level) / 2,
        time:       resource.minutes <= user.daily_min ? 1 : user.daily_min / resource.minutes,
        quality:    rating.count ? rating.avg / 5 : 0.6,
        popularity: Math.log(resource.views + 1) / Math.log(maxViews + 1)
      };
      const score = Object.keys(W).reduce((sum, k) => sum + W[k] * factors[k], 0) / totalW * 100;

      const why = [];
      if (m && m.total >= 2 && factors.topic > 0.5)  why.push(`you scored ${m.correct}/${m.total} in ${resource.topic}`);
      if (factors.semester === 1 && factors.dept === 1) why.push(`for your department, semester ${resource.semester}`);
      if (user.interests.includes(resource.subject)) why.push(`you follow ${resource.subject}`);
      if (factors.level === 1)                        why.push("right level for you");
      if (resource.minutes <= user.daily_min)         why.push(`fits your ${user.daily_min}-min daily slot`);
      if (completed.has(resource.id))                 why.push("already completed");
      return { resource, score, factors, why: why.slice(0, 3).join(" · ") || "popular on campus" };
    })
    .sort((a, b) => b.score - a.score);
}

/* ---------- Lost & found matching suggestions -------------------------------- */
const STOP_WORDS = new Set(["the", "and", "with", "for", "was", "has", "have", "near", "lost", "found", "left", "this", "that", "from", "our"]);
const words = text => new Set(String(text).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2 && !STOP_WORDS.has(w)));

// Compares one report with opposite-kind reports: same category, shared words, same place, close dates.
function matchSuggestions(item, items) {
  const mine = words(`${item.title} ${item.description}`);
  return items
    .filter(o => o.kind !== item.kind && o.status === "open" && o.id !== item.id)
    .map(other => {
      const theirs  = words(`${other.title} ${other.description}`);
      const shared  = [...mine].filter(w => theirs.has(w));
      const days    = Math.abs((new Date(other.event_date) - new Date(item.event_date)) / 86400000);
      let score = 0;
      if (other.category === item.category) score += 3;
      score += Math.min(4, shared.length * 1.5);
      if (other.location.toLowerCase() === item.location.toLowerCase()) score += 2;
      if (days <= 7) score += 1;
      return { item: other, score, shared };
    })
    .filter(m => m.score >= 4)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}
