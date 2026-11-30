/**
 * How the AI work grew, step by step. Every figure here comes from the
 * résumé or a project case study, so it lives in code next to them.
 */
export type AiStep = {
  stage: string;
  when: string;
  title: string;
  detail: string;
  figure: { value: string; label: string };
  href: string;
};

export const aiPath: AiStep[] = [
  {
    stage: 'Classical NLP',
    when: '2022',
    title: 'Sentiment analysis at Illinois',
    detail: 'Led the project: feature engineering and a Naive Bayes classifier over airline customer feedback.',
    figure: { value: '96%', label: 'classification accuracy' },
    href: '/projects/twitter-sentiment-analysis',
  },
  {
    stage: 'Machine learning',
    when: 'Personal project',
    title: 'MLB prediction model',
    detail: 'XGBoost, Random Forest and Logistic Regression over 30+ engineered features, cross-validated, backtested against the odds, then tested with real bets.',
    figure: { value: '84%', label: 'of recommended bets won in live testing' },
    href: '/projects/mlb-bet-prediction-model',
  },
  {
    stage: 'Formal training',
    when: '2024 to 2026',
    title: 'Executive MS in Data Analytics',
    detail: 'McDaniel College, completed while working full time as an analyst.',
    figure: { value: '3.96', label: 'GPA out of 4.0' },
    href: '/journey#executive-master-of-science-in-data-analytics',
  },
  {
    stage: 'LLMs in production',
    when: '2024 to today',
    title: 'RAG and multi-agent systems',
    detail: 'Retrieval pipelines that read multi-hundred-page RFPs, and agents built on GPT-4 and Claude that track and score new opportunities.',
    figure: { value: '~60%', label: 'less manual review' },
    href: '/journey#citi-business-analyst',
  },
  {
    stage: 'Products',
    when: 'Today',
    title: 'RespondQik, ProcureIQ and Snout&About',
    detail: 'Language models put to work on proposals and procurement, and the same product discipline applied to a consumer idea.',
    figure: { value: '3', label: 'products in progress' },
    href: '/projects',
  },
];
