// Everything you will want to change later is in this file.
// Copy an existing block, edit the words, keep the commas. The page builds itself from it.

const CONTENT = {
  name: 'Arnav Sangal',

  // The big headline, and what you are applying for right now
  role: 'Software developer',
  status: 'open to roles in Delhi NCR',
  intro: 'I build web apps with React, Node.js and Python, and I test what I build. I also write extensions for Microsoft Dynamics 365 Business Central.',
  facts: [
    ['Main skills', 'Java, Python, JavaScript, React'],
    ['Specialism', 'Business Central extensions in AL'],
    ['Worked at', 'Dynamics Square, Unisub Technologies'],
    ['Degree', 'B.Tech in Computer Science, 2026']
  ],

  // Newest or strongest first.
  // featured: true   shows a large card. Leave it out for a row in the list below the cards.
  // skills           each one becomes a button above the projects. List every skill the project shows,
  //                  spelled the same way each time. Buttons follow the order skills first appear here.
  // tools            smaller details, shown on the project but not as buttons.
  // image            a screenshot in this folder, such as 'my-app.png'. (art is for the built-in drawings.)
  projects: [
    {
      name: 'SkillBridge',
      skills: ['React', 'Node.js', 'PostgreSQL', 'REST APIs'],
      featured: true,
      art: 'swap',
      line: 'Trade a skill you have for one you want. No money changes hands.',
      text: 'A full-stack web app that covers the whole exchange: find a partner, agree a swap, chat live, meet on a video call with screen sharing, then rate each other.',
      when: 'Team of three, January to May 2026',
      tools: ['Socket.IO', 'WebRTC'],
      link: 'https://github.com/arnavsangal/Skill-Bridge'
    },
    {
      name: 'PrepForge AI',
      skills: ['React', 'Python', 'AI', 'Testing'],
      featured: true,
      art: 'rag',
      line: 'Interview practice that shows where each answer came from.',
      text: 'A local-first assistant. It splits your study notes into chunks, retrieves the closest matches to a question and writes an answer with source references.',
      when: 'Solo project, June to July 2026',
      tools: ['Django', 'Ollama', 'ChromaDB'],
      link: 'https://github.com/arnavsangal/PrepForge-AI'
    },
    {
      name: 'Customer credit control',
      skills: ['AL (Business Central)', 'Testing'],
      featured: true,
      art: 'credit',
      line: 'Stops a sales order before it takes a customer over their limit.',
      text: 'Checks balance plus order amount at posting. If the total is over the limit, it blocks the order and raises an approval request to accept or reject.',
      when: 'Personal practice project, 2026',
      tools: ['Event subscribers', 'FlowFields'],
      link: 'https://github.com/arnavsangal/Dynamics-Business-Central'
    },
    {
      name: 'Sales order import',
      skills: ['AL (Business Central)'],
      line: 'Reads Excel rows, validates them and creates one sales order per customer.',
      tools: ['Excel Buffer'],
      link: 'https://github.com/arnavsangal/Dynamics-Business-Central/tree/HEAD/5.%20TaskExcelTempSO'
    },
    {
      name: 'Reference number flow',
      skills: ['AL (Business Central)'],
      line: 'Carries a customer field through the sales order, posted documents and ledger entry.',
      tools: ['Event subscribers'],
      link: 'https://github.com/arnavsangal/Dynamics-Business-Central/tree/HEAD/3.%20TaskCustomerFieldFlow'
    },
    {
      name: 'Employee advances',
      skills: ['AL (Business Central)'],
      line: 'Tracks advances against a limit per employee.',
      tools: ['RDLC report'],
      link: 'https://github.com/arnavsangal/Dynamics-Business-Central/tree/HEAD/11.%20EmployeeAdvanceManagementSystem'
    },
    {
      name: 'OAuth 2.0 tokens',
      skills: ['AL (Business Central)', 'REST APIs'],
      line: 'Client-credentials sign-in for web services, with caching and expiry tracking. In progress.',
      tools: ['HttpClient', 'JSON'],
      link: 'https://github.com/arnavsangal/Dynamics-Business-Central/tree/HEAD/16.%20OAuth%20API%20Call'
    }
  ],

  // Newest first. Dates are 'year-month'. For a job you are in now, use to: 'now'.
  // The timeline bars work themselves out from the dates.
  experience: [
    {
      role: 'Business Central Junior Technical Consultant',
      company: 'Dynamics Square (MPG Group)',
      from: '2026-09', to: '2026-11',
      did: [
        'Built an Excel importer for the General Journal in AL.',
        'Added a custom customer field and carried it through to posted sales invoices.',
        'Corrected and improved existing RDLC reports.'
      ]
    },
    {
      role: 'QA and Support Lead',
      company: 'Unisub Technologies',
      from: '2026-07', to: '2026-09',
      did: [
        'Promoted from Developer Intern to lead a team of five.',
        'Owned test strategy and quality sign-off before each release.',
        'Triaged production issues and coordinated fixes with the engineering team.',
        'Identified more than 20 product enhancements aimed at the main causes of user drop-off.'
      ]
    },
    {
      role: 'Developer Intern',
      company: 'Unisub Technologies',
      from: '2026-01', to: '2026-06',
      // Optional before and after bars. "after" is the percentage that is left.
      compare: { title: 'Regression testing time', note: 'cut by about 70 to 75%', after: 27.5 },
      did: [
        'Fixed more than 60 bugs across the interface, backend and APIs, including 15 or more critical ones.',
        'Built a suite of more than 70 end-to-end tests in Playwright and Pytest, which took coverage to about 85% and contributed to roughly 30% fewer production defects.',
        'Streamlined admin dashboard workflows, with about 20% less operational effort.',
        'Contributed to Merchant Dashboard work that improved performance by about 30 to 35%.'
      ]
    }
  ],

  skills: [
    ['Languages', 'Java, Python, JavaScript, AL'],
    ['Web', 'React, Node.js, REST APIs, Socket.IO, WebRTC'],
    ['Data and AI', 'PostgreSQL, ChromaDB, Ollama, RAG'],
    ['Testing', 'Playwright, Pytest, regression testing'],
    ['Business Central', 'Extensions, events, RDLC reports, API pages']
  ],

  results: [
    ['8.17', 'CGPA out of 10. B.Tech in Computer Science and Engineering, DIT University, Dehradun, 2022 to 2026.'],
    ['100%', 'in Java hands-on programming on the TCS iON NQT, with 82.73% overall in the IT test.'],
    ['150+', 'LeetCode problems solved.'],
    ['94.6%', 'average across certifications in Java, RDBMS, front-end development and JavaScript.']
  ],
  learning: 'Now preparing for Microsoft’s Business Central Developer Associate exam, MB-820.',

  contact: {
    title: 'Hiring a software developer?',
    text: 'I’m based in Muzaffarnagar, Uttar Pradesh, and open to roles in Delhi NCR.',
    email: 'arnavsangal751@gmail.com',
    links: [
      ['LinkedIn', 'https://www.linkedin.com/in/arnav-sangal'],
      ['GitHub', 'https://github.com/arnavsangal']
    ]
  }
};
