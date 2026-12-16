/* Job Match Arena: content data. All names, companies and details come from the class job-ad and portfolio posters. */

const TERMS = [
  { id: 'rem', term: 'Remuneration', def: 'Total salary / pay package', bm: 'Saraan: gaji dan faedah keseluruhan', ex: 'Remuneration & Benefits: Basic salary RM1,700 – RM1,900', core: true },
  { id: 'kpi', term: 'KPI', def: 'Work target to achieve', bm: 'Petunjuk Prestasi Utama: sasaran kerja yang perlu dicapai', ex: 'Achieve monthly KPI and sales targets', core: true },
  { id: 'b2b', term: 'B2B / B2C', def: 'Business-to-business / business-to-customer', bm: 'Perniagaan kepada perniagaan / perniagaan kepada pengguna', ex: 'Sales segment: B2B and B2C', core: true },
  { id: 'adhoc', term: 'Ad hoc tasks', def: 'Extra tasks given when needed', bm: 'Tugas tambahan yang diberi apabila perlu', ex: 'Perform ad hoc tasks assigned by the supervisor', core: true },
  { id: 'fast', term: 'Fast-paced', def: 'Busy workplace that needs quick action', bm: 'Persekitaran kerja yang sibuk dan memerlukan tindakan pantas', ex: 'Able to multitask in a fast-paced environment', core: true },
  { id: 'cold', term: 'Cold call', def: 'Contacting a new potential customer', bm: 'Menghubungi bakal pelanggan baharu secara terus', ex: 'Conduct cold calls and follow-up with potential clients', core: true },
  { id: 'lead', term: 'Lead generation', def: 'Finding potential customers', bm: 'Penjanaan prospek: mencari bakal pelanggan', ex: 'Generate new leads and identify business prospects', core: true },
  { id: 'client', term: 'Client servicing', def: 'Supporting and maintaining clients', bm: 'Memberi sokongan dan mengekalkan hubungan dengan klien', ex: 'Experience in lead generation and client servicing', core: true },
  { id: 'prob', term: 'Probation period', def: 'Trial working period', bm: 'Tempoh percubaan sebelum disahkan jawatan', ex: 'Probation period: 3 months', core: true },
  { id: 'career', term: 'Career advancement', def: 'Opportunity to grow in career', bm: 'Peluang untuk maju dalam kerjaya', ex: 'Career advancement opportunities', core: true },
  { id: 'report', term: 'Reporting line', def: 'The person you report to at work', bm: 'Barisan pelaporan: penyelia atau pengurus yang anda laporkan kepadanya', ex: 'Reporting line: Administration Manager' },
  { id: 'comm', term: 'Commission / incentive', def: 'Extra pay for sales or good performance', bm: 'Komisen atau insentif atas jualan atau prestasi', ex: 'Commission and performance incentive' },
  { id: 'ot', term: 'Overtime (OT) claim', def: 'Payment for extra hours worked', bm: 'Tuntutan bayaran kerja lebih masa', ex: 'Overtime (OT) claim' },
  { id: 'hybrid', term: 'Hybrid work mode', def: 'A mix of office work and remote work', bm: 'Mod kerja campuran: di pejabat dan dari rumah', ex: 'Work mode: On-site / Hybrid discussion during interview' },
  { id: 'adv', term: 'An advantage / preferred', def: 'Not compulsory, but gives the applicant an edge', bm: 'Satu kelebihan (bukan wajib)', ex: 'Basic computer knowledge is an advantage' },
  { id: 'ess', term: 'Essential requirement', def: 'A must-have condition for the job', bm: 'Syarat wajib untuk jawatan ini', ex: 'Minimum qualification: SPM or Certificate' }
];

/* Fill-in-the-blank items built from the real job ads. d = distractor term ids */
const CLOZE = [
  { s: 'Basic salary, allowances, EPF and medical benefits are all part of the ___ package.', a: 'rem', d: ['prob', 'adhoc', 'report'], src: 'All five job ads list “Remuneration & Benefits”.' },
  { s: 'A Sales Executive must conduct ___ and follow up with potential clients.', a: 'cold', d: ['prob', 'adhoc', 'hybrid'], src: 'Prime Axis: “Conduct cold calls and follow-up with potential clients”.' },
  { s: 'Experience in ___ means you know how to find potential customers.', a: 'lead', d: ['ot', 'report', 'adhoc'], src: 'Prime Axis: “Experience in lead generation and client servicing”.' },
  { s: 'Daniel achieved 110% ___ for three months in a row, so he reached his work target.', a: 'kpi', d: ['prob', 'career', 'hybrid'], src: 'Daniel’s portfolio: “Achieved 110% KPI for 3 consecutive months”.' },
  { s: 'The supervisor may give you ___, such as helping with an unplanned event.', a: 'adhoc', d: ['rem', 'prob', 'b2b'], src: 'BrightMart, NovaSpark and Meridian: “Perform ad hoc tasks assigned by…”.' },
  { s: 'New BrightMart staff must finish a 3-month ___ before they are confirmed.', a: 'prob', d: ['career', 'ot', 'report'], src: 'BrightMart: “Probation period: 3 months”.' },
  { s: 'Marketing teams work in a ___ environment, so you must multitask and move quickly.', a: 'fast', d: ['hybrid', 'ot', 'ess'], src: 'NovaSpark and PixelBloom both ask for a fast-paced environment.' },
  { s: 'Prime Axis sells to companies and to individual customers. Its sales segment is ___.', a: 'b2b', d: ['kpi', 'cold', 'rem'], src: 'Prime Axis: “Sales segment: B2B and B2C”.' },
  { s: 'Training, mentoring and promotion chances show a good ___ opportunity.', a: 'career', d: ['prob', 'ot', 'adhoc'], src: 'NovaSpark, Prime Axis and PixelBloom: “Career advancement opportunities”.' },
  { s: 'Keeping good relationships with existing customers is called ___.', a: 'client', d: ['lead', 'cold', 'kpi'], src: 'Prime Axis: “Maintain good relationships with existing clientele”.' }
];

/* Job ads. Line index numbers are used by the LINKS tables below, so keep the order. */
const JOBS = {
  bm: {
    id: 'bm', short: 'BrightMart', co: 'BrightMart Lifestyle Sdn. Bhd.', role: 'Retail Sales Assistant', loc: 'Port Dickson, Negeri Sembilan',
    color: '#0d7f86', color2: '#e0a21a', img: 'assets/job-brightmart.webp',
    about: 'Support daily retail operations and provide friendly customer service in our lifestyle store.',
    terms: ['rem', 'prob', 'adhoc', 'ot', 'adv', 'ess'],
    lines: [
      ['Responsibility', 'Assist customers and recommend suitable products'],
      ['Responsibility', 'Handle cashiering and basic stock replenishment'],
      ['Responsibility', 'Maintain product displays and store cleanliness'],
      ['Responsibility', 'Support promotional activities and after-sales service'],
      ['Responsibility', 'Perform ad hoc tasks assigned by the supervisor'],
      ['Requirement', 'Minimum qualification: SPM or Certificate'],
      ['Requirement', 'Fresh school leavers are encouraged to apply'],
      ['Requirement', 'Good interpersonal and communication skills'],
      ['Requirement', 'Able to work shift, weekends and public holidays'],
      ['Requirement', 'Basic computer knowledge is an advantage'],
      ['Requirement', 'Team player with a positive attitude'],
      ['Requirement', 'Possess own transport is preferred'],
      ['Pay & benefits', 'Basic salary: RM1,700 – RM1,900'],
      ['Pay & benefits', 'Attendance allowance provided'],
      ['Pay & benefits', 'Overtime (OT) claim'],
      ['Pay & benefits', 'EPF, SOCSO and EIS'],
      ['Pay & benefits', 'Medical benefits and annual leave'],
      ['Pay & benefits', 'Onboarding training provided'],
      ['Application', 'Employment type: Full-time'],
      ['Application', 'Probation period: 3 months']
    ]
  },
  ns: {
    id: 'ns', short: 'NovaSpark', co: 'NovaSpark Marketing Sdn. Bhd.', role: 'Junior Marketing Assistant', loc: 'Seremban, Negeri Sembilan',
    color: '#e8592f', color2: '#1b2f5b', img: 'assets/job-novaspark.webp',
    about: 'Assist the marketing team in planning campaigns, preparing promotional materials and supporting brand awareness activities.',
    terms: ['rem', 'adhoc', 'fast', 'report', 'career', 'ess'],
    lines: [
      ['Responsibility', 'Support online and offline marketing campaigns'],
      ['Responsibility', 'Prepare simple promotional content and captions'],
      ['Responsibility', 'Assist with market research and competitor monitoring'],
      ['Responsibility', 'Update campaign records and prepare basic reports'],
      ['Responsibility', 'Coordinate with team members on event or campaign tasks'],
      ['Responsibility', 'Perform ad hoc tasks assigned by the marketing executive'],
      ['Requirement', 'Diploma in Marketing, Business or related field'],
      ['Requirement', 'Fresh graduates are encouraged to apply'],
      ['Requirement', 'Basic knowledge of Canva, Microsoft Office and social media'],
      ['Requirement', 'Good written and verbal communication skills'],
      ['Requirement', 'Able to multitask in a fast-paced environment'],
      ['Requirement', 'Creative, organized and willing to learn'],
      ['Requirement', 'Team player with positive interpersonal skills'],
      ['Pay & benefits', 'Basic salary: RM2,100 – RM2,400'],
      ['Pay & benefits', 'Meal and transport allowance'],
      ['Pay & benefits', 'EPF, SOCSO and EIS'],
      ['Pay & benefits', 'Annual leave and medical benefits'],
      ['Pay & benefits', 'Onboarding and mentoring support'],
      ['Pay & benefits', 'Career advancement opportunities'],
      ['Application', 'Employment type: Full-time'],
      ['Application', 'Reporting line: Marketing Executive']
    ]
  },
  pa: {
    id: 'pa', short: 'Prime Axis', co: 'Prime Axis Solutions Sdn. Bhd.', role: 'Sales Executive', loc: 'Kuala Lumpur',
    color: '#d6342b', color2: '#142a57', img: 'assets/job-primeaxis.webp',
    about: 'Build customer relationships, generate new business and achieve monthly sales targets for the company.',
    terms: ['rem', 'kpi', 'cold', 'lead', 'client', 'b2b', 'comm', 'career', 'adv'],
    lines: [
      ['Responsibility', 'Conduct cold calls and follow-up with potential clients'],
      ['Responsibility', 'Generate new leads and identify business prospects'],
      ['Responsibility', 'Present products and close sales effectively'],
      ['Responsibility', 'Maintain good relationships with existing clientele'],
      ['Responsibility', 'Prepare sales reports and update customer records'],
      ['Responsibility', 'Achieve monthly KPI and sales targets'],
      ['Requirement', 'Diploma in Business, Marketing or related field'],
      ['Requirement', 'At least 1 year of prior sales experience is preferred'],
      ['Requirement', 'Strong communication and negotiation skills'],
      ['Requirement', 'Target-driven and confident in closing sales'],
      ['Requirement', 'Experience in lead generation and client servicing'],
      ['Requirement', 'Willing to travel and possess own transport'],
      ['Requirement', 'Able to work independently and as a team player'],
      ['Pay & benefits', 'Basic salary: RM2,500 – RM3,200'],
      ['Pay & benefits', 'Commission and performance incentive'],
      ['Pay & benefits', 'Mobile and travel allowance'],
      ['Pay & benefits', 'EPF, SOCSO and EIS'],
      ['Pay & benefits', 'Medical claim and annual leave'],
      ['Pay & benefits', 'Career advancement opportunities'],
      ['Application', 'Employment type: Full-time'],
      ['Application', 'Sales segment: B2B and B2C']
    ]
  },
  pb: {
    id: 'pb', short: 'PixelBloom', co: 'PixelBloom Digital Sdn. Bhd.', role: 'Social Media Executive', loc: 'Petaling Jaya, Selangor',
    color: '#7b3fa8', color2: '#e8579b', img: 'assets/job-pixelbloom.webp',
    about: 'Plan, create and manage engaging social media content to strengthen the company’s online presence.',
    terms: ['rem', 'fast', 'hybrid', 'comm', 'career', 'adv'],
    lines: [
      ['Responsibility', 'Create content for Facebook, Instagram, TikTok and LinkedIn'],
      ['Responsibility', 'Write captions and schedule posts according to the content calendar'],
      ['Responsibility', 'Design simple visuals using Canva or similar tools'],
      ['Responsibility', 'Monitor engagement and prepare monthly analytics reports'],
      ['Responsibility', 'Support digital campaigns and respond to online enquiries'],
      ['Responsibility', 'Coordinate with clients and internal stakeholders on content needs'],
      ['Requirement', 'Diploma or Degree in Marketing, Mass Communication or related field'],
      ['Requirement', 'Experience in content creation or social media management is an advantage'],
      ['Requirement', 'Skilled in Canva, CapCut or basic editing tools'],
      ['Requirement', 'Creative thinker with good copywriting skills'],
      ['Requirement', 'Able to work in a fast-paced environment'],
      ['Requirement', 'Good multitasking and time management skills'],
      ['Requirement', 'Positive attitude and strong interpersonal skills'],
      ['Pay & benefits', 'Basic salary: RM2,600 – RM3,000'],
      ['Pay & benefits', 'Performance incentive provided'],
      ['Pay & benefits', 'EPF, SOCSO and EIS'],
      ['Pay & benefits', 'Medical benefits and annual leave'],
      ['Pay & benefits', 'Training and portfolio development support'],
      ['Pay & benefits', 'Career advancement opportunities'],
      ['Application', 'Employment type: Full-time'],
      ['Application', 'Work mode: On-site / Hybrid discussion during interview']
    ]
  },
  md: {
    id: 'md', short: 'Meridian', co: 'Meridian Support Services Sdn. Bhd.', role: 'Administrative Executive', loc: 'Cyberjaya, Selangor',
    color: '#2f7a3a', color2: '#12315c', img: 'assets/job-meridian.webp',
    about: 'Provide administrative support to ensure smooth office operations and accurate documentation.',
    terms: ['rem', 'adhoc', 'report', 'adv'],
    lines: [
      ['Responsibility', 'Manage documents, filing and data entry accurately'],
      ['Responsibility', 'Prepare meeting schedules, minutes and basic reports'],
      ['Responsibility', 'Handle correspondence and office communication'],
      ['Responsibility', 'Coordinate appointments and support daily office operations'],
      ['Responsibility', 'Assist in record keeping and document control'],
      ['Responsibility', 'Perform ad hoc tasks assigned by the supervisor'],
      ['Requirement', 'Diploma or Degree in Business Administration or related field'],
      ['Requirement', 'Prior experience in administrative work is an advantage'],
      ['Requirement', 'Proficient in Microsoft Office applications'],
      ['Requirement', 'Detail-oriented with strong organizational skills'],
      ['Requirement', 'Able to multitask and meet deadlines'],
      ['Requirement', 'Good interpersonal and problem-solving skills'],
      ['Requirement', 'Able to work independently with minimal supervision'],
      ['Pay & benefits', 'Basic salary: RM2,400 – RM2,800'],
      ['Pay & benefits', 'Attendance allowance provided'],
      ['Pay & benefits', 'EPF, SOCSO and EIS'],
      ['Pay & benefits', 'Medical benefits and annual leave'],
      ['Pay & benefits', 'Training and onboarding support'],
      ['Pay & benefits', 'Stable career development pathway'],
      ['Application', 'Employment type: Full-time'],
      ['Application', 'Reporting line: Administration Manager']
    ]
  }
};

/* Candidate portfolios. */
const CANDS = {
  A: {
    id: 'A', name: 'Aina Sofea Ramli', tag: 'Friendly, reliable, ready to grow in customer service', color: '#e0a21a', img: 'assets/cand-a.webp', job: 'bm',
    hint: 'Check the minimum qualification and who the ad encourages to apply. Which ad welcomes school leavers?',
    lines: [
      ['Qualification', 'SPM (2024)'],
      ['Qualification', 'Certificate in Basic Retail Operations (short course)'],
      ['Qualification', 'Basic computer knowledge'],
      ['Experience', 'Part-time cashier assistant at a mini market (4 months)'],
      ['Experience', 'Helped with stock arrangement and customer enquiries'],
      ['Experience', 'Assisted school cooperative sales during events'],
      ['Skill', 'Customer service'],
      ['Skill', 'Basic cashiering and POS handling'],
      ['Skill', 'Stock replenishment'],
      ['Skill', 'Communication skills, teamwork, time management'],
      ['Attribute', 'Positive attitude, fast learner, punctual and responsible'],
      ['Attribute', 'Able to work shifts; comfortable working with people'],
      ['Other', 'Languages: Bahasa Melayu, English'],
      ['Other', 'Transport: Own motorcycle'],
      ['Other', 'Availability: Immediate'],
      ['Profile', 'A motivated school leaver with a friendly attitude and strong customer service interest']
    ]
  },
  B: {
    id: 'B', name: 'Nur Alya Syafiqah', tag: 'Creative, organized, ready to support marketing campaigns', color: '#e8592f', img: 'assets/cand-b.webp', job: 'ns',
    hint: 'Which ad welcomes fresh graduates and asks for basic Canva and a Diploma in Marketing?',
    lines: [
      ['Qualification', 'Diploma in Marketing (2026)'],
      ['Qualification', 'Basic Canva skills'],
      ['Qualification', 'Microsoft Office proficiency'],
      ['Experience', 'Internship with campus promotion unit (3 months)'],
      ['Experience', 'Helped prepare captions and simple promotional posters'],
      ['Experience', 'Assisted event registration and campaign record updates'],
      ['Skill', 'Canva'],
      ['Skill', 'Microsoft Office'],
      ['Skill', 'Social media basics'],
      ['Skill', 'Communication skills'],
      ['Skill', 'Teamwork'],
      ['Skill', 'Basic report preparation'],
      ['Attribute', 'Creative thinker'],
      ['Attribute', 'Willing to learn'],
      ['Attribute', 'Organized and responsible'],
      ['Attribute', 'Able to multitask'],
      ['Attribute', 'Positive attitude'],
      ['Other', 'Languages: Bahasa Melayu, English'],
      ['Other', 'Availability: Immediate'],
      ['Other', 'Extra: Experience in student event promotion'],
      ['Profile', 'A fresh diploma graduate with strong interest in marketing communication, brand support and campaign coordination']
    ]
  },
  C: {
    id: 'C', name: 'Daniel Hakim Iskandar', tag: 'Target-driven, confident and experienced in building sales results', color: '#d6342b', img: 'assets/cand-c.webp', job: 'pa',
    hint: 'Which ad wants cold calls, KPI, lead generation and a candidate with own transport who is willing to travel?',
    lines: [
      ['Qualification', 'Diploma in Business Studies (2024)'],
      ['Qualification', 'Sales communication workshop'],
      ['Qualification', 'Basic CRM knowledge'],
      ['Experience', 'Sales representative at a mobile accessories company (1 year 6 months)'],
      ['Experience', 'Conducted cold calls and follow-up with prospects'],
      ['Experience', 'Achieved 110% KPI for 3 consecutive months'],
      ['Experience', 'Handled both B2B and walk-in customers'],
      ['Skill', 'Cold calling'],
      ['Skill', 'Lead generation'],
      ['Skill', 'Negotiation'],
      ['Skill', 'Closing sales'],
      ['Skill', 'Client servicing'],
      ['Skill', 'Sales report updates'],
      ['Attribute', 'Persuasive'],
      ['Attribute', 'Resilient'],
      ['Attribute', 'Independent'],
      ['Attribute', 'Team player'],
      ['Attribute', 'Results-oriented'],
      ['Other', 'Languages: Bahasa Melayu, English'],
      ['Other', 'Transport: Own car'],
      ['Other', 'Willing to travel'],
      ['Other', 'Availability: Immediate']
    ]
  },
  D: {
    id: 'D', name: 'Siti Hajar Nabila', tag: 'Detail-oriented, efficient and strong in office coordination', color: '#2f7a3a', img: 'assets/cand-d.webp', job: 'md',
    hint: 'Which ad asks for filing, minutes, Microsoft Office and careful, accurate documentation?',
    lines: [
      ['Qualification', 'Diploma in Business Administration (2025)'],
      ['Qualification', 'Advanced Microsoft Office skills'],
      ['Qualification', 'Familiar with Google Workspace'],
      ['Experience', 'Administrative assistant intern and junior admin support experience (1 year combined)'],
      ['Experience', 'Prepared meeting schedules and minutes'],
      ['Experience', 'Managed filing, data entry and correspondence'],
      ['Experience', 'Supported office coordination and document control'],
      ['Skill', 'Document management'],
      ['Skill', 'Microsoft Office'],
      ['Skill', 'Scheduling'],
      ['Skill', 'Record keeping'],
      ['Skill', 'Multitasking'],
      ['Skill', 'Communication'],
      ['Attribute', 'Organized'],
      ['Attribute', 'Accurate'],
      ['Attribute', 'Dependable'],
      ['Attribute', 'Problem-solver'],
      ['Attribute', 'Able to work independently'],
      ['Other', 'Languages: Bahasa Melayu, English'],
      ['Other', 'Availability: Immediate'],
      ['Other', 'Comfortable working with deadlines']
    ]
  },
  E: {
    id: 'E', name: 'Farisya Qistina', tag: 'Creative digital communicator with strong content and design skills', color: '#7b3fa8', img: 'assets/cand-e.webp', job: 'pb',
    hint: 'Which ad needs CapCut, TikTok content and social media management experience?',
    lines: [
      ['Qualification', 'Diploma in Mass Communication (2025)'],
      ['Qualification', 'Certificate in Digital Content Creation'],
      ['Qualification', 'Skilled in Canva and CapCut'],
      ['Experience', 'Social media intern at a small business (5 months)'],
      ['Experience', 'Created posts for Instagram and TikTok'],
      ['Experience', 'Wrote captions and scheduled content'],
      ['Experience', 'Monitored engagement and supported online enquiries'],
      ['Skill', 'Canva'],
      ['Skill', 'CapCut'],
      ['Skill', 'Copywriting'],
      ['Skill', 'Content planning'],
      ['Skill', 'Social media management'],
      ['Skill', 'Basic analytics'],
      ['Attribute', 'Creative'],
      ['Attribute', 'Proactive'],
      ['Attribute', 'Trend-aware'],
      ['Attribute', 'Collaborative'],
      ['Attribute', 'Able to multitask'],
      ['Other', 'Languages: Bahasa Melayu, English'],
      ['Other', 'Availability: Immediate'],
      ['Other', 'Portfolio includes student campaign and freelance content samples']
    ]
  }
};

/* Strong evidence pairs for each correct match: [job line index, candidate line index]. */
const LINKS = {
  A: [[0, 6], [1, 7], [1, 3], [3, 5], [4, 8], [5, 0], [5, 1], [6, 15], [6, 0], [7, 9], [8, 11], [9, 2], [10, 9], [11, 13], [0, 4]],
  B: [[0, 3], [1, 4], [3, 5], [3, 11], [4, 19], [6, 0], [7, 20], [8, 1], [8, 6], [9, 9], [10, 15], [11, 12], [11, 13], [11, 14], [12, 10], [8, 8]],
  C: [[0, 4], [0, 7], [1, 8], [2, 10], [3, 11], [4, 12], [5, 5], [6, 0], [7, 3], [8, 9], [9, 17], [10, 8], [10, 11], [11, 19], [11, 20], [12, 15], [12, 16], [20, 6]],
  D: [[0, 5], [0, 7], [1, 4], [1, 9], [2, 5], [3, 6], [4, 6], [4, 10], [6, 0], [7, 3], [8, 1], [8, 8], [9, 14], [10, 20], [10, 11], [11, 16], [12, 17]],
  E: [[0, 4], [1, 5], [2, 2], [2, 7], [3, 6], [3, 12], [4, 6], [6, 0], [7, 3], [7, 11], [8, 8], [8, 2], [9, 9], [11, 17], [12, 16]]
};

const TRAP_AD = 'The poster’s colour and layout';
const TRAP_CAND = 'The candidate’s photo';

/* Duel cards */
const DUELS = [
  { q: 'Alya (B) and Farisya (E) both list Canva. Why does Alya fit NovaSpark better than PixelBloom?',
    o: ['Her photo matches the orange NovaSpark poster', 'NovaSpark asks for a Diploma in Marketing and welcomes fresh graduates. PixelBloom wants content-creation experience and CapCut, which Farisya has', 'NovaSpark pays more than PixelBloom', 'Alya has more work experience than Farisya'], a: 1,
    why: 'Match by evidence. NovaSpark: “Fresh graduates are encouraged to apply”. Farisya has the 5-month social media internship and CapCut that PixelBloom asks for.',
    say: 'We match Alya with NovaSpark because the job ad welcomes fresh graduates and asks for a Diploma in Marketing, and she is a fresh diploma graduate.' },
  { q: 'Daniel (C) has a business diploma. Why is he not the best match for Meridian’s Administrative Executive?',
    o: ['Meridian only accepts degree holders', 'Meridian needs filing, minutes and Microsoft Office detail work. Daniel’s evidence is cold calls and KPI, which fits Prime Axis', 'Daniel’s Bahasa Melayu is weak', 'Daniel lives too far from Cyberjaya'], a: 1,
    why: 'Meridian accepts a Diploma or a Degree, so qualification is not the problem. The experience and skills do not match.',
    say: 'The job ad requires detail-oriented admin work, but Daniel’s portfolio shows cold calls and KPI results, so he is more suitable for Prime Axis.' },
  { q: 'Aina (A) has SPM only. Why can she still be matched with BrightMart?',
    o: ['BrightMart does not check qualifications', 'SPM is higher than a diploma', 'The minimum qualification is SPM or Certificate, school leavers are encouraged, and she has retail cashier experience, shift flexibility and own motorcycle', 'Retail jobs never need experience'], a: 2,
    why: 'Evidence from BOTH sides: ad says “SPM or Certificate”, “Fresh school leavers are encouraged to apply”, “Possess own transport is preferred”.',
    say: 'The job ad requires SPM or a Certificate, and Aina has both SPM (2024) and a retail operations certificate.' },
  { q: 'Which job ad lists a 3-month probation period?',
    o: ['BrightMart', 'Prime Axis', 'PixelBloom', 'Meridian'], a: 0,
    why: 'BrightMart, Application Details: “Probation period: 3 months”. A probation period is a trial working period.',
    say: 'The strongest evidence is the line “Probation period: 3 months” in the BrightMart job ad.' },
  { q: 'Which TWO job ads ask for a “fast-paced environment”?',
    o: ['BrightMart and Prime Axis', 'NovaSpark and PixelBloom', 'Meridian and Prime Axis', 'BrightMart and Meridian'], a: 1,
    why: 'NovaSpark: “Able to multitask in a fast-paced environment”. PixelBloom: “Able to work in a fast-paced environment”.',
    say: 'Both NovaSpark and PixelBloom require candidates to work in a fast-paced environment.' },
  { q: 'Daniel’s portfolio says “Achieved 110% KPI for 3 consecutive months”. Which Prime Axis line is the best match?',
    o: ['Medical claim and annual leave', 'Achieve monthly KPI and sales targets', 'Sales segment: B2B and B2C', 'Employment type: Full-time'], a: 1,
    why: 'A KPI is a work target. The responsibility “Achieve monthly KPI and sales targets” matches his results directly.',
    say: 'The job ad requires monthly KPI achievement, and the candidate achieved 110% KPI for three consecutive months.' }
];

/* ---------- Stage 4: SD Dream World ---------- */
const SD_AD = {
  co: 'SD Dream World Sdn. Bhd.', role: 'Account Assistant', loc: 'Klang Valley',
  resp: [
    'Process accounts payable (AP) and accounts receivable (AR) invoices accurately',
    'Prepare aging reports and monthly bank reconciliations',
    'Key in daily transactions using Autocount',
    'Follow up on supplier and customer payments, including Mandarin-speaking vendors',
    'Support month-end closing as instructed by the Senior Accountant',
    'Perform ad hoc tasks assigned by the Finance Manager'
  ],
  req: [
    'Diploma or Degree in Accountancy, Business or related field',
    'Fresh graduates are strongly encouraged to apply',
    'Minimum 1 year working experience in accounts is required',
    'Proficient in MS Excel. Autocount or SQL Accounting is an advantage',
    'Able to communicate in English and Bahasa Melayu. Mandarin is an advantage',
    'Able to meet tight deadlines with high accuracy',
    'Able to start immediately or within 2 weeks'
  ],
  pay: ['Basic salary: RM2,400 – RM2,900', 'EPF, SOCSO and EIS', 'Medical benefits', 'Probation period: 3 months', 'KPI: posting accuracy and on-time month-end reports'],
  trap: [1, 2] /* indexes in req */
};

const FINALISTS = {
  sarah: { id: 'sarah', name: 'Sarah Lim', age: 22, color: '#2a6fd6',
    lines: ['Diploma in Accountancy (CGPA 3.78), fresh graduate', '4-month internship (invoice data entry)', 'Advanced MS Excel + basic Autocount', 'Fluent: BM, English, Mandarin', 'Location: Kajang. Start: immediately'],
    strength: 'Intern supervisor: top intern of her batch, very accurate keying, and learned Autocount posting in one week. Fluent Mandarin helps with vendor calls.',
    flag: 'Panics when figures change at the last minute and has never prepared a month-end aging report on her own.' },
  amir: { id: 'amir', name: 'Amir Hakim', age: 25, color: '#1a8f6a',
    lines: ['Diploma in Business Studies (CGPA 3.15)', '2 years Accounts Clerk (AP/AR and aging reports)', 'High MS Excel + SQL Accounting', 'Fluent: BM, English. Basic Mandarin', 'Location: Shah Alam. Notice: 1 month'],
    strength: 'Previous manager: handled 300+ invoices a month, prepared aging reports independently, and stays calm with angry vendors.',
    flag: 'Often late submitting month-end reports and skips the second check of totals when rushed. One-month notice delays the start date.' },
  aisyah: { id: 'aisyah', name: 'Aisyah Rahman', age: 24, color: '#c2488a',
    lines: ['Bachelor of Management (CGPA 3.45)', '1 year Logistics Customer Coordinator', 'Intermediate MS Excel. No Autocount', 'Fluent: BM, English. Elementary Mandarin', 'Location: Balakong. Start: immediately'],
    strength: 'Previous employer: 100% punctual, calm and polite with difficult customers, and persistent in payment follow-up calls.',
    flag: 'No accounting training or Autocount. Made repeated invoice-entry errors in her first months. Her 1 year is logistics, not accounts.' }
};

const HOT_Q = [
  { q: 'Tell us about your experience with invoices and accounts.',
    a: { sarah: 'During my internship I keyed in about 40 supplier invoices a day and matched them with purchase orders. I have not prepared an aging report myself, but I watched my supervisor prepare two.',
         amir: 'For two years I handled AP and AR for around 300 invoices a month and prepared the aging report at every month-end. I use SQL Accounting daily.',
         aisyah: 'My job was logistics customer coordination, but I handled delivery orders and invoices for customers and followed up late payments. I studied management, not accounting.' } },
  { q: 'What do you do when the numbers change at the last minute?',
    a: { sarah: 'I feel stressed at first, but I recheck every figure twice. If I am not sure, I ask my senior before I post anything.',
         amir: 'I just work faster and send the report. Honestly, when the deadline is very close I sometimes skip the second check.',
         aisyah: 'I make a checklist and confirm the new figures with the person in charge before I change anything.' } },
  { q: 'When can you start?',
    a: { sarah: 'I can start immediately.',
         amir: 'My notice period is one month. I can ask my manager to shorten it, but I cannot promise.',
         aisyah: 'I can start immediately.' } },
  { q: 'Which accounting software can you use?',
    a: { sarah: 'Basic Autocount. I learned it in my internship and I still practise with the free trial.',
         amir: 'SQL Accounting every day. I have not used Autocount, but the screens look similar.',
         aisyah: 'I have not used Autocount. I track invoices in Excel and I am ready to learn.' } },
  { q: 'Can you work with Mandarin-speaking suppliers?',
    a: { sarah: 'Yes, I am fluent in Mandarin and can follow up with suppliers directly.',
         amir: 'I speak basic Mandarin. I can manage simple calls, but I would need help for detailed discussions.',
         aisyah: 'My Mandarin is elementary. I would use English or ask a colleague to help.' } }
];

const MATRIX = [
  { id: 'qual', c: 'Relevant qualification' },
  { id: 'exp', c: 'Accounts experience (ad says minimum 1 year)' },
  { id: 'soft', c: 'Excel and accounting software' },
  { id: 'mand', c: 'Mandarin for vendor calls' },
  { id: 'start', c: 'Can start within 2 weeks' },
  { id: 'acc', c: 'Accuracy and reliability' },
  { id: 'press', c: 'Handles last-minute pressure' }
];

const ROLES = [
  { r: 'Lead Recruiter', d: 'Keeps time, makes the final call' },
  { r: 'Evidence Hunter', d: 'Finds and pins lines from both sides' },
  { r: 'Terminology Checker', d: 'Uses the term bank correctly' },
  { r: 'Presenter', d: 'Speaks using the sentence frames' }
];

const STAGES = [
  { id: 'start', label: 'Start', min: 5 },
  { id: 'sprint', label: 'Term Sprint', min: 12 },
  { id: 'match', label: 'Match & Prove', min: 25 },
  { id: 'duel', label: 'Duel & Pitch', min: 30 },
  { id: 'final', label: 'SD Dream World', min: 20 },
  { id: 'report', label: 'Report & Exit', min: 5 }
];
