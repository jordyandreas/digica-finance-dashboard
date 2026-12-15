-- Four general articles (one per category).
-- Safe to re-run: ON CONFLICT (slug) DO NOTHING.
-- Paste into Supabase SQL Editor, or apply via db push / migration runner.
-- read_time_* is set from body word count at ~200 wpm (ceil), matching app logic.

INSERT INTO public.lms_articles (
  slug,
  category,
  title,
  excerpt,
  body_html,
  status,
  published_at,
  display_date,
  read_time_minutes,
  read_time_display
)
VALUES
(
  'understanding-joins-without-the-confusion',
  'SQL',
  'Understanding Joins Without the Confusion',
  'Joins look intimidating at first. Once you know what each side keeps and what one output row means, they become much easier.',
  $html$<p>Joins are where many SQL learners get stuck. The syntax looks short, but the result can quietly change the meaning of every metric that follows. That is why joins feel confusing: the query can run successfully while the answer is already wrong.</p><p>The key is not memorizing every join type on day one. It is understanding what rows you keep, what rows you drop, and what one row in the output is supposed to represent.</p><h2>Start with these basics</h2><ul><li>INNER JOIN keeps only rows that match on both sides.</li><li>LEFT JOIN keeps all rows from the left table, matched or not.</li><li>A many-to-one join can multiply rows and inflate totals.</li><li>Always check row counts before and after the join.</li></ul><p>If revenue suddenly doubles after joining order lines to payments, you probably multiplied rows. That is a grain problem, not a chart problem.</p><h2>A simple habit that helps</h2><p>Before you write JOIN, write the business question and the grain of the answer. Are you counting orders, customers, or order lines? Once that is clear, choose the join that protects that grain. Readable aliases and a quick spot-check on a known total will catch most beginner mistakes.</p><p>Joins stop being mysterious when you treat them as decisions about which rows belong together — not as a quiz on keywords.</p>$html$,
  'published',
  '2026-12-14T17:00:00.000Z'::timestamptz,
  'December 15, 2026',
  2,
  '2 min read'
),
(
  'kpi-vs-vanity-metrics-what-to-track',
  'Analytics',
  'KPI vs Vanity Metrics: What Should You Track?',
  'Not every number that goes up is useful. Good metrics help a team decide; vanity metrics mostly help a slide look busy.',
  $html$<p>It is easy to fill a dashboard with impressive-looking numbers: page views, downloads, social likes, raw signups. Some of those can be useful. Many of them only create the feeling of progress without telling anyone what to do next.</p><p>That is the difference between a KPI and a vanity metric. One supports a decision. The other mostly supports a presentation.</p><h2>How to tell them apart</h2><ul><li>A KPI is tied to a goal the team already cares about.</li><li>A vanity metric often moves for reasons the team cannot act on.</li><li>A good metric has a clear definition, owner, and review cadence.</li><li>If the number changes and nobody knows what to do, it is probably vanity.</li></ul><p>Example: total app downloads can rise while retention falls. Downloads look great in a report. Retention usually tells you more about product health.</p><h2>Track fewer, better numbers</h2><p>Start with the decisions your team makes every week. Choose metrics that would change those decisions if they moved. Drop charts that only exist because the data was available.</p><p>Analytics gets clearer when teams stop celebrating every rising line. The useful question is not “what can we measure?” It is “what should we watch because it changes what we do?”</p>$html$,
  'published',
  '2026-12-13T17:00:00.000Z'::timestamptz,
  'December 14, 2026',
  2,
  '2 min read'
),
(
  'why-train-test-split-matters',
  'Data Science',
  'Why Train-Test Split Matters',
  'A model that looks perfect on the data it already saw can still fail on new data. Splitting is how you catch that early.',
  $html$<p>One of the most common beginner mistakes in data science is evaluating a model on the same data used to train it. The score looks strong. The notebook looks finished. Then the model meets new data and the performance drops.</p><p>A train-test split exists to answer a harder question: how well does this model work on examples it has not seen yet?</p><h2>What the split protects you from</h2><ul><li>Memorizing patterns that only exist in the training set</li><li>Overconfident accuracy that will not hold in production</li><li>Choosing a complex model that only looks better because it overfit</li><li>Shipping a result you cannot defend when real data arrives</li></ul><p>The test set is not for endless tuning. If you keep adjusting until the test score looks perfect, you have quietly turned the test set into training data.</p><h2>Keep the idea simple</h2><p>Train on one portion. Evaluate on a held-out portion. For time-based problems, respect time order so future rows are not leaked into training. Report both the method and the held-out result when you share the work.</p><p>Train-test split is not advanced theory. It is a basic honesty check. Without it, a strong-looking model may only be good at repeating the past.</p>$html$,
  'published',
  '2026-12-12T17:00:00.000Z'::timestamptz,
  'December 13, 2026',
  1,
  '1 min read'
),
(
  'soft-skills-that-matter-in-data-jobs',
  'Career',
  'Soft Skills That Matter in Data Jobs',
  'Technical skills get you into the conversation. Communication, curiosity, and judgment are what make people trust your work.',
  $html$<p>Job posts for data roles list SQL, Python, and tools. That can make soft skills feel secondary. In day-to-day work, they are often what separates a useful teammate from someone who only delivers files nobody can use.</p><p>Data work almost always ends in a conversation: a meeting, a Slack thread, a review, or a decision. Soft skills shape whether that conversation goes well.</p><h2>Skills that show up every week</h2><ul><li>Asking clarifying questions before diving into analysis</li><li>Explaining results without hiding behind jargon</li><li>Admitting uncertainty when the data is incomplete</li><li>Listening to stakeholders who know the business context</li><li>Writing short updates that busy people can act on</li></ul><p>These are not “nice extras.” They reduce rework, prevent wrong assumptions, and help your analysis get adopted.</p><h2>How to practice them</h2><p>Treat every project write-up as communication practice. Summarize the finding in two sentences. Present it to a friend who is not in data. Ask what was unclear. That feedback is as useful as another technical tutorial.</p><p>Tools will keep changing. People who can frame problems, explain tradeoffs, and earn trust will still be valuable. Build those skills on purpose, not only after the first awkward stakeholder meeting.</p>$html$,
  'published',
  '2026-12-11T17:00:00.000Z'::timestamptz,
  'December 12, 2026',
  1,
  '1 min read'
)
ON CONFLICT (slug) DO NOTHING;
