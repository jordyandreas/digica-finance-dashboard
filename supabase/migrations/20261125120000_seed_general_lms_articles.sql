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
  'sql-vs-excel-when-to-move-beyond-spreadsheets',
  'SQL',
  'SQL vs Excel: When to Move Beyond Spreadsheets',
  'Spreadsheets are great for quick work. When data grows, gets shared, or needs to be repeated, SQL starts paying for itself.',
  $html$<p>Excel is often the first data tool people learn, and for good reason. It is visual, flexible, and fast for small tasks. Many careers in data start with a spreadsheet and a curious question. The problem is not Excel itself. The problem is using it for work it was never designed to carry.</p><p>At some point, the file gets too large, the formulas get too fragile, or three people are editing three different copies. That is usually the moment SQL becomes worth learning.</p><h2>Signs you have outgrown the spreadsheet</h2><ul><li>The file slows down or crashes when you filter or sort.</li><li>You repeat the same manual steps every week.</li><li>Nobody is sure which version of the file is correct.</li><li>The data you need lives in a database, not in an export.</li><li>You struggle to explain how a number was calculated.</li></ul><p>SQL solves many of these by keeping the logic in a query. The query can be rerun, reviewed, and shared without copying data around.</p><h2>You do not have to choose one</h2><p>Most analysts use both. SQL pulls and shapes the data. Excel or a BI tool presents it, checks a quick idea, or builds a small model for a meeting. The skill is knowing which step belongs where.</p><p>If your spreadsheet work is starting to feel repetitive or risky, that is not a sign you failed. It is a sign you are ready for the next tool.</p>$html$,
  'published',
  '2026-11-24T17:00:00.000Z'::timestamptz,
  'November 25, 2026',
  2,
  '2 min read'
),
(
  'why-data-cleaning-takes-so-long',
  'Analytics',
  'Why Data Cleaning Takes So Long (and Why It Matters)',
  'Cleaning is not busywork before the real analysis. It is where most of the trust in your final number is earned.',
  $html$<p>Ask analysts where their time goes, and many will say the same thing: cleaning. Fixing dates, removing duplicates, deciding what a blank value means, and matching names that should be the same. It can feel like a delay before the interesting part begins.</p><p>In practice, cleaning is a big part of the analysis. Every choice you make here shapes the final answer. If the cleaning is careless, the chart will be confident and wrong.</p><h2>What usually needs attention</h2><ul><li>Duplicate records that inflate counts or revenue.</li><li>Missing values that could mean zero, unknown, or not applicable.</li><li>Inconsistent formats for dates, currencies, or categories.</li><li>Outliers that may be real events or simple entry errors.</li><li>Test or internal accounts mixed in with real customers.</li></ul><p>None of these are rare. Real data is collected by people and systems that were not thinking about your analysis.</p><h2>Make cleaning visible</h2><p>Write down what you changed and why. A short list of assumptions helps reviewers trust the result and helps you repeat the work next month. It also makes conversations easier when a stakeholder asks why your number differs from another report.</p><p>Fast analysis on dirty data is not fast. It just moves the cost to later, when someone discovers the mistake. Careful cleaning is how analysts protect their credibility.</p>$html$,
  'published',
  '2026-11-23T17:00:00.000Z'::timestamptz,
  'November 24, 2026',
  2,
  '2 min read'
),
(
  'python-for-data-science-what-to-learn-first',
  'Data Science',
  'Python for Data Science: What to Learn First',
  'Python has a huge ecosystem. Beginners move faster when they learn a small, useful core before chasing every library.',
  $html$<p>Python is one of the most common languages in data science, and its ecosystem can feel endless. New learners often jump between tutorials, libraries, and frameworks without building a stable base. The result is a lot of exposure and very little confidence.</p><p>A focused starting path works better. Learn the pieces you will use in almost every project, then add specialized tools when a real problem needs them.</p><h2>A practical learning order</h2><ul><li>Core Python: variables, lists, dictionaries, loops, and functions.</li><li>Pandas for loading, cleaning, filtering, and grouping data.</li><li>Basic visualization with Matplotlib or Seaborn.</li><li>NumPy concepts that Pandas and models rely on.</li><li>Scikit-learn for simple models, train-test splits, and evaluation.</li></ul><p>Deep learning frameworks, big data tools, and advanced libraries can wait. They make more sense once you can already finish a small project from start to end.</p><h2>Learn through projects</h2><p>Pick a dataset that interests you and answer one question with it. Load it, clean it, explore it, and build a simple baseline model if it fits. Every gap you hit becomes your next topic to study.</p><p>Python skill grows when it is attached to real problems. A short project you finish teaches more than ten tutorials you only follow along with.</p>$html$,
  'published',
  '2026-11-22T17:00:00.000Z'::timestamptz,
  'November 23, 2026',
  2,
  '2 min read'
),
(
  'data-analyst-vs-data-scientist-which-role-fits-you',
  'Career',
  'Data Analyst vs Data Scientist: Which Role Fits You?',
  'Both roles work with data, but the daily work, skills, and expectations are different. Knowing the difference helps you choose a clearer path.',
  $html$<p>Data analyst and data scientist are often mentioned together, and job posts sometimes blur the line. That confusion makes it hard for learners to decide where to focus. The roles do overlap, but their center of gravity is different.</p><p>Choosing a direction early helps you pick the right projects, learn the right skills, and tell a consistent story to recruiters.</p><h2>How the roles usually differ</h2><ul><li>Analysts focus on what happened and why, using metrics, reports, and dashboards.</li><li>Data scientists focus more on prediction, experiments, and models.</li><li>Analysts spend more time with stakeholders and business questions.</li><li>Data scientists spend more time on statistics, validation, and model behavior.</li><li>Both rely heavily on SQL, clean data, and clear communication.</li></ul><p>Titles vary by company, so always read the actual responsibilities in a job post rather than trusting the label.</p><h2>How to choose</h2><p>If you enjoy turning business questions into clear answers and explaining results to people, analytics may fit you well. If you enjoy statistics, building models, and testing how well predictions hold up, data science may be the better path.</p><p>You do not have to decide forever. Many people start as analysts and move toward data science later. What matters is choosing one direction for now, so your learning and portfolio point the same way.</p>$html$,
  'published',
  '2026-11-21T17:00:00.000Z'::timestamptz,
  'November 22, 2026',
  2,
  '2 min read'
)
ON CONFLICT (slug) DO NOTHING;
