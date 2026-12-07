-- Idempotent Supabase Seed Script generated from https://github.com/SLxnoat
-- Run this in the Supabase SQL Editor to populate profile_settings, projects, experience, and skills.
-- No secrets or service_role keys are included.

-- 1. Profile Settings
INSERT INTO public.profile_settings (
  id,
  full_name,
  monogram,
  headline,
  specialization_tags,
  bio,
  availability_text,
  is_available,
  location,
  email,
  avatar_url,
  resume_url,
  version_tag,
  social_links,
  updated_at
)
VALUES (
  '00000000-0000-4000-8000-000000000001',
  'Charuka Mayura Bandara',
  'CMB',
  'AI / ML, Agentic AI & Systems Engineer',
  ARRAY['AI / ML', 'Agentic AI', 'Generative AI', 'Computer Vision', 'Data Science'],
  'IT undergraduate & engineering intern specializing in AI/ML, Agentic AI, Computer Vision, and full-stack systems. Maintaining 30+ public GitHub repositories across LangGraph multi-agent pipelines, XGBoost predictive modeling, and production TypeScript platforms.',
  'Open to Associate / Junior / Intern Roles (Onsite · Hybrid · Remote)',
  true,
  'Gampaha / Colombo, Sri Lanka',
  'charuka03bc@gmail.com',
  NULL,
  NULL,
  'v2.0.0',
  '[
    {"id":"soc-github","platform":"github","label":"GitHub","url":"https://github.com/SLxnoat","is_published":true,"display_order":0},
    {"id":"soc-linkedin","platform":"linkedin","label":"LinkedIn","url":"https://www.linkedin.com/in/charuka-mayura","is_published":true,"display_order":1}
  ]'::jsonb,
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  monogram = EXCLUDED.monogram,
  headline = EXCLUDED.headline,
  specialization_tags = EXCLUDED.specialization_tags,
  bio = EXCLUDED.bio,
  availability_text = EXCLUDED.availability_text,
  is_available = EXCLUDED.is_available,
  location = EXCLUDED.location,
  email = EXCLUDED.email,
  version_tag = EXCLUDED.version_tag,
  social_links = EXCLUDED.social_links,
  updated_at = NOW();

-- 2. Projects (from SLxnoat GitHub)
INSERT INTO public.projects (
  id, title, slug, category, summary, case_study_md, tech_stack, metrics_highlight,
  thumbnail_url, repo_url, live_url, is_featured, is_published, display_order
)
VALUES
  (
    '10000000-0000-4000-8000-000000000001',
    'DocuAgent AI v2',
    'docuagent-ai-v2',
    'Agentic AI',
    'Autonomous documentation engine eliminating manual technical writing with a live Playwright CDP browser recording workspace and multi-agent LangGraph pipeline.',
    '<p>DocuAgent AI v2 observes live browser interactions via Playwright CDP telemetry and synthesizes structured technical manuals using a multi-agent LangGraph workflow and Ollama LLMs.</p><ul><li>Live embedded browser stream + Markdown preview</li><li>Human-in-the-loop chat refinement</li><li>One-click PDF export</li></ul>',
    ARRAY['Python', 'LangGraph', 'Playwright CDP', 'React', 'Ollama'],
    'Multi-agent LangGraph + live CDP telemetry + PDF export',
    NULL,
    'https://github.com/SLxnoat/DocuAgent_v2',
    NULL,
    true, true, 0
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    'J.A.R.V.I.S. Mark LVII',
    'jarvis-mark-lvii',
    'Agentic AI',
    'Cross-platform personal AI workstation with a PyQt6 holographic HUD, bidirectional Gemini Live voice streaming, local ChromaDB vector memory, and OS orchestration.',
    '<p>Extended from open-source foundations into a modular autonomous workstation with direct OS-level orchestration and vector memory.</p><ul><li>110+ commits &amp; 69 autonomous plugins</li><li>23 OS orchestration modules</li><li>51+ automated tests</li></ul>',
    ARRAY['Python', 'PyQt6', 'Gemini Live API', 'ChromaDB', 'Playwright'],
    '69 autonomous plugins · 23 OS modules · 51+ tests',
    NULL,
    'https://github.com/SLxnoat/JARVIS-Mark-LVII',
    NULL,
    true, true, 1
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    'Handwritten Digit Identifier (CNN)',
    'handwritten-digit-identifier',
    'Computer Vision',
    'Convolutional Neural Network trained on 60,000 MNIST samples paired with an interactive drawable canvas for real-time digit inference.',
    '<p>End-to-end computer vision pipeline from CNN model training in TensorFlow/Keras to real-time canvas inference.</p><ul><li>95%+ classification accuracy</li><li>Real-time drawable canvas preprocessing</li></ul>',
    ARRAY['Python', 'TensorFlow', 'Keras', 'OpenCV', 'Streamlit'],
    '95%+ accuracy on 60,000 MNIST samples',
    NULL,
    'https://github.com/SLxnoat/digit_identifier',
    NULL,
    true, true, 2
  ),
  (
    '10000000-0000-4000-8000-000000000004',
    'Lanka Microfinance AI',
    'lanka-microfinance-ai',
    'ML & Data Science',
    'Alternative credit scoring system for Sri Lankan micro-entrepreneurs using utility bill consistency and mobile reload signals instead of traditional CRIB records.',
    '<p>Engineered to evaluate creditworthiness for unbanked micro-entrepreneurs using cost-sensitive XGBoost and fairness-aware threshold optimization.</p><ul><li>96% accuracy on V1 prototype</li><li>87% accuracy on realistic noisy V2 dataset</li><li>Handled 75/25 class imbalance</li></ul>',
    ARRAY['Python', 'XGBoost', 'Scikit-learn', 'Streamlit'],
    '96% V1 accuracy · 87% realistic noisy V2',
    NULL,
    'https://github.com/SLxnoat/Lanka-Microfinance-AI',
    NULL,
    true, true, 3
  ),
  (
    '10000000-0000-4000-8000-000000000005',
    'Lanka Auto Advisor',
    'lanka-auto-advisor',
    'ML & Data Science',
    'Macro-aware vehicle price prediction engine for the Sri Lankan used-car market incorporating USD/LKR exchange rates and inflation regimes.',
    '<p>Combines vehicle specifications with macroeconomic regime clustering across volatile 2019–2026 market cycles.</p><ul><li>0.9422 R² score &amp; Rs. 349,447 MAE</li><li>Trained on ~4,000 market records</li></ul>',
    ARRAY['Python', 'XGBoost', 'Scikit-learn', 'Pandas', 'Streamlit'],
    '0.9422 R² · Rs. 349,447 MAE (~4,000 records)',
    NULL,
    'https://github.com/SLxnoat/Lanka-Auto-Advisor',
    NULL,
    true, true, 4
  ),
  (
    '10000000-0000-4000-8000-000000000006',
    'AutoData Agent Pro',
    'autodata-agent-pro',
    'Agentic AI',
    'Agentic data engineering pipeline with dedicated Profiler and Cleaner AI agents that inspect, summarize, and clean uploaded CSV/Excel datasets.',
    '<p>Multi-agent Streamlit pipeline automating exploratory data profiling and action-logged data cleaning using Google Gemini.</p>',
    ARRAY['Python', 'Streamlit', 'Google Gemini API', 'Pandas', 'NumPy'],
    'Automated Profiler + Cleaner agentic pipeline',
    NULL,
    'https://github.com/SLxnoat/AutoData_Agent_Pro',
    NULL,
    false, true, 5
  ),
  (
    '10000000-0000-4000-8000-000000000007',
    'Invoice Parser Pro',
    'invoice-parser-pro',
    'Computer Vision',
    'Multimodal invoice extraction web app using LangChain and Google Gemini Vision to parse document images into SQLAlchemy and Excel records.',
    '<p>Automates structured line-item extraction from invoice scans using LangChain + Gemini Vision with Flask-SQLAlchemy persistence.</p>',
    ARRAY['Python', 'Flask', 'LangChain', 'Gemini Vision', 'SQLAlchemy'],
    'Multimodal OCR + structured Excel export',
    NULL,
    'https://github.com/SLxnoat/invoice-parser-pro',
    NULL,
    false, true, 6
  ),
  (
    '10000000-0000-4000-8000-000000000008',
    'Laptop Price Predictor',
    'laptop-price-predictor',
    'ML & Data Science',
    'End-to-end Random Forest regression app predicting laptop market prices from hardware specs with automated PPI and CPU/GPU feature engineering.',
    '<p>Achieves 0.887 R² score with automated hardware spec parsing and live deployment on Streamlit Cloud.</p>',
    ARRAY['Python', 'Scikit-learn', 'Pandas', 'Streamlit'],
    '0.887 R² score · Live on Streamlit Cloud',
    NULL,
    'https://github.com/SLxnoat/laptop_price_predictor',
    'https://laptop-price-predictor-xnoat.streamlit.app/',
    false, true, 7
  ),
  (
    '10000000-0000-4000-8000-000000000009',
    'ARIA v2 — Adaptive Role Intelligence',
    'aria-v2',
    'Agentic AI',
    'Offline AI learning coach powered by Ollama (LLaMA 3.2) generating personalized roadmaps, project ideas, and weekly task plans.',
    '<p>5-tab Streamlit UI with persistent JSON learner profiles and fully local LLM inference via Ollama.</p>',
    ARRAY['Python', 'Streamlit', 'Ollama', 'LLaMA 3.2'],
    'Fully offline local LLM coaching pipeline',
    NULL,
    'https://github.com/SLxnoat/Project--ARIA',
    NULL,
    false, true, 8
  ),
  (
    '10000000-0000-4000-8000-000000000010',
    'Fake News Detection (Hybrid NLP)',
    'fake-news-detection',
    'ML & Data Science',
    'Misinformation classification pipeline combining traditional TF-IDF lexical features with BERT contextual embeddings and metadata analysis.',
    '<p>Hybrid NLP architecture evaluating TF-IDF + BERT embeddings for robust misinformation detection.</p>',
    ARRAY['Python', 'BERT', 'TF-IDF', 'Scikit-learn', 'NLP'],
    'Hybrid TF-IDF + BERT NLP pipeline',
    NULL,
    'https://github.com/SLxnoat/fake-news-detection',
    NULL,
    false, true, 9
  ),
  (
    '10000000-0000-4000-8000-000000000011',
    'NXT Camp — Esports Platform',
    'nxt-camp',
    'Systems',
    'Full-stack esports tournament platform with competitive ladders, live WebSocket brackets, team check-in, Season Pass XP, and PWA offline support.',
    '<p>Real-time competitive gaming architecture with WebSocket bracket synchronization, Zod validation, and HMAC-SHA256 HttpOnly session cookies.</p>',
    ARRAY['React 19', 'TypeScript', 'Express', 'WebSockets', 'Prisma'],
    'Live WebSocket brackets · PWA offline shell',
    NULL,
    'https://github.com/SLxnoat/NXT-Camp',
    NULL,
    false, true, 10
  ),
  (
    '10000000-0000-4000-8000-000000000012',
    'EduMart — Learning Marketplace',
    'edumart',
    'Systems',
    'Containerized e-commerce marketplace for past papers, e-books, and lecture packs with multi-role RBAC, JWT revocation, and 24/7 AI support.',
    '<p>Dockerized React + Express + MySQL 8 platform with 30 passing automated tests and an integrated AI customer support chatbot.</p>',
    ARRAY['React 18', 'Node.js', 'Express', 'MySQL 8', 'Docker'],
    '30 passing tests · Dockerized RBAC stack',
    NULL,
    'https://github.com/SLxnoat/EduMart',
    NULL,
    false, true, 11
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  slug = EXCLUDED.slug,
  category = EXCLUDED.category,
  summary = EXCLUDED.summary,
  case_study_md = EXCLUDED.case_study_md,
  tech_stack = EXCLUDED.tech_stack,
  metrics_highlight = EXCLUDED.metrics_highlight,
  repo_url = EXCLUDED.repo_url,
  live_url = EXCLUDED.live_url,
  is_featured = EXCLUDED.is_featured,
  is_published = EXCLUDED.is_published,
  display_order = EXCLUDED.display_order;

-- 3. Experience & Education
INSERT INTO public.experience (
  id, role, organization, location, start_date, end_date, is_current,
  summary, highlights, entry_type, is_published, display_order
)
VALUES
  (
    '20000000-0000-4000-8000-000000000001',
    'Intern — Enterprise IT & Software Engineering',
    'Electricity Distribution Lanka (Pvt) Ltd (EDL)',
    'Sri Lanka',
    'Jul 2026',
    NULL,
    true,
    'Developing enterprise IT service-desk workflows and internal tooling aligned with ISO/IEC 20000-1 & 27001 standards; architected DocuAgent AI.',
    ARRAY['FastAPI', 'React', 'React Native (Expo)', 'PostgreSQL', 'ISO/IEC 20000-1 & 27001'],
    'work',
    true,
    0
  ),
  (
    '20000000-0000-4000-8000-000000000002',
    'Tech Lead & AI/System Architect',
    'Repo-Rangers',
    'Remote',
    '2025',
    NULL,
    true,
    'Leading a 5-person engineering crew across commercial multi-tenant SaaS and POS systems—owning architecture, PR gatekeeping, and AI-assisted review workflows.',
    ARRAY['System Architecture', 'PR Gatekeeping', 'Next.js & Supabase RLS', 'AI PM Workflows'],
    'work',
    true,
    1
  ),
  (
    '20000000-0000-4000-8000-000000000003',
    'Founder & Lead Developer',
    'ArtXpert-Code & ArtXpert',
    'Sri Lanka',
    '2022',
    NULL,
    true,
    'Building open-source AI/ML & full-stack tools under ArtXpert-Code (2024–Present), alongside brand & UI design under ArtXpert (2022–Present).',
    ARRAY['Open-Source AI/ML', 'Full-Stack Engineering', 'Brand & UI Design'],
    'work',
    true,
    2
  ),
  (
    '20000000-0000-4000-8000-000000000004',
    'BSc (Hons) Information Technology',
    'Horizon Campus',
    'Sri Lanka',
    '2023',
    '2027',
    true,
    'Undergraduate specialization in Artificial Intelligence, Machine Learning, and Software Systems.',
    ARRAY['AI/ML', 'Data Science', 'Software Engineering'],
    'education',
    true,
    3
  )
ON CONFLICT (id) DO UPDATE SET
  role = EXCLUDED.role,
  organization = EXCLUDED.organization,
  location = EXCLUDED.location,
  start_date = EXCLUDED.start_date,
  end_date = EXCLUDED.end_date,
  is_current = EXCLUDED.is_current,
  summary = EXCLUDED.summary,
  highlights = EXCLUDED.highlights,
  entry_type = EXCLUDED.entry_type,
  is_published = EXCLUDED.is_published,
  display_order = EXCLUDED.display_order;

-- 4. Skills
INSERT INTO public.skills (id, group_name, items, accent_tone, is_published, display_order)
VALUES
  (
    '30000000-0000-4000-8000-000000000001',
    'AI, LLMs & Agents',
    ARRAY['LangGraph', 'LangChain', 'ChromaDB', 'Gemini Live API', 'Ollama', 'RAG', 'Playwright CDP'],
    'emerald',
    true,
    0
  ),
  (
    '30000000-0000-4000-8000-000000000002',
    'ML & Computer Vision',
    ARRAY['PyTorch', 'TensorFlow', 'Scikit-learn', 'XGBoost', 'OpenCV', 'Pandas', 'NumPy'],
    'cyan',
    true,
    1
  ),
  (
    '30000000-0000-4000-8000-000000000003',
    'Backend & Full-Stack',
    ARRAY['FastAPI', 'Python', 'TypeScript', 'React', 'Next.js', 'React Native (Expo)', 'PostgreSQL', 'Supabase'],
    'emerald',
    true,
    2
  ),
  (
    '30000000-0000-4000-8000-000000000004',
    'MLOps & Engineering',
    ARRAY['Docker', 'Git & GitHub', 'Linux / Bash', 'REST APIs', 'WebSockets', 'CI/CD'],
    'cyan',
    true,
    3
  )
ON CONFLICT (id) DO UPDATE SET
  group_name = EXCLUDED.group_name,
  items = EXCLUDED.items,
  accent_tone = EXCLUDED.accent_tone,
  is_published = EXCLUDED.is_published,
  display_order = EXCLUDED.display_order;
