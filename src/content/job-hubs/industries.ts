import type { IndustryGuide } from './types'

/**
 * Industry guides for job category hubs. Written individually; see the rules
 * in ./types.ts. "Our past vacancies" statements are taken from vacancies
 * actually published on this site.
 */
export const industryGuides: IndustryGuide[] = [
  {
    slug: 'hospitality',
    summary: 'Hotels, restaurants, cafés and bars: the sector we recruit for most.',
    metaTitle: 'Hospitality Jobs in Uganda and Career Paths',
    metaDescription:
      'Hospitality job vacancies in Kampala and Uganda from a hospitality-focused recruitment agency, plus how careers in hotels, restaurants and cafés develop.',
    h1: 'Hospitality jobs in Uganda',
    intro: [
      'Hospitality is the sector Job Link Uganda knows best. Most of the vacancies we publish are for hotels, restaurants, cafés and bars in and around Kampala, from waiters and baristas to chefs, supervisors and managers.',
      'This page brings together every open hospitality vacancy we are recruiting for, and explains how a hospitality career usually develops in Uganda.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'Where hospitality careers start, and where they lead',
        lead: 'Hospitality is one of the few sectors where people regularly move from entry-level jobs to management without a degree, through experience and reliability.',
        items: [
          {
            title: 'Entry level',
            text: 'Kitchen helper, steward, runner, housekeeping attendant, junior waiter or waitress. You learn standards, speed and teamwork.',
          },
          {
            title: 'Skilled roles',
            text: 'Waiter or waitress, barista, bartender, cook, receptionist, cashier. Employers now expect experience and specific skills.',
          },
          {
            title: 'Supervision',
            text: 'Restaurant supervisor, head waiter, sous chef, housekeeping supervisor. You run a shift and train others.',
          },
          {
            title: 'Management',
            text: 'Restaurant manager, head chef, hotel or resort manager. These roles usually ask for several years of experience and proven leadership.',
          },
        ],
      },
      {
        kind: 'text',
        heading: 'What every hospitality employer checks',
        paragraphs: [
          'Whatever the role, three things decide most hospitality hiring decisions: how you treat customers, whether you turn up on time for every shift, and whether you can be trusted with cash, stock and other people’s property. Your CV and referees should give evidence of all three.',
          'Training helps you move up faster, especially if you are starting out. A short practical course in food and beverage service, food safety or front office shows employers you understand the basics before your first shift.',
        ],
      },
    ],
    employers: {
      heading: 'Recruiting hospitality staff?',
      text: 'Hospitality recruitment is our specialism. We understand how restaurants and hotels run, and we screen candidates against the standards of your venue before you interview them.',
      serviceSlug: 'hospitality-recruitment',
    },
    faqs: [
      {
        q: 'Which hospitality jobs can I get without experience?',
        a: 'Kitchen helper, steward, runner and housekeeping roles are the most common starting points. Some employers also take trainee waiters and waitresses.',
      },
      {
        q: 'Does Job Link Uganda offer hospitality training?',
        a: 'Yes. We offer practical hospitality training for individuals and on-site staff training for businesses. Completing a course does not guarantee a job.',
      },
    ],
    related: {
      industries: ['hotel', 'restaurant', 'kitchen', 'bar-and-cafe'],
      locations: ['kampala', 'kololo', 'kansanga', 'entebbe'],
      articles: ['jobs-in-uganda-hotel-hospitality-jobs-kampala', 'cv-for-hospitality-jobs', 'restaurant-interview-questions'],
    },
  },
  {
    slug: 'hotel',
    summary: 'Front office, housekeeping, food and beverage and hotel management.',
    metaTitle: 'Hotel Jobs in Uganda: Every Department',
    metaDescription:
      'Current hotel job vacancies in Uganda and a department-by-department guide to hotel work: front office, housekeeping, food and beverage and management.',
    h1: 'Hotel jobs in Uganda',
    intro: [
      'A hotel is several businesses under one roof, and each department hires for different skills. Knowing which department suits you makes your application far more convincing than applying for “any hotel job”.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'Hotel departments and the roles in them',
        items: [
          {
            title: 'Front office',
            text: 'Receptionists, reservations staff, night auditors and concierges. You check guests in and out, take bookings and payments, and solve problems. Computer skills and clear spoken English are essential.',
          },
          {
            title: 'Housekeeping',
            text: 'Room attendants, laundry staff and housekeeping supervisors. The work is physical and detailed: rooms must meet a checklist every time.',
          },
          {
            title: 'Food and beverage',
            text: 'Waiters, waitresses, bartenders, chefs and stewards for restaurants, room service, conferences and events.',
          },
          {
            title: 'Management and support',
            text: 'Hotel and resort managers, HR, accounts, maintenance, security and drivers. Our past manager vacancies asked for proven experience running hotel operations.',
          },
        ],
      },
      {
        kind: 'text',
        heading: 'How hotel interviews differ',
        paragraphs: [
          'Hotels often interview in stages: a first conversation, then a meeting with the department head, and sometimes a practical test such as preparing a room, taking a mock booking or serving a table. Expect questions about handling a difficult guest, working night or weekend shifts, and keeping guest information private.',
          'Presentation matters in every department that meets guests. Arrive neat, on time, and able to describe a specific time you looked after a customer well.',
        ],
      },
    ],
    employers: {
      heading: 'Staffing a hotel, lodge or resort?',
      text: 'We recruit across hotel departments, from front desk and housekeeping to food and beverage and management, and we can focus searches on candidates near your property, including outside Kampala.',
      serviceSlug: 'hotel-staff-recruitment',
    },
    faqs: [
      {
        q: 'Do hotel receptionists need a qualification?',
        a: 'Many hotels prefer a certificate or diploma in hotel management or tourism, but experience, computer skills and good communication can matter as much. Each vacancy states what the employer requires.',
      },
      {
        q: 'Are there hotel jobs outside Kampala?',
        a: 'Yes. Hotels in Entebbe, upcountry towns and near national parks recruit too. We have recruited for a resort manager in Kazo, in western Uganda.',
      },
    ],
    related: {
      industries: ['hospitality', 'restaurant', 'cleaning-and-facilities'],
      locations: ['entebbe', 'bugolobi', 'kololo', 'mbarara'],
      articles: ['jobs-in-uganda-hotel-hospitality-jobs-kampala', 'recruitment-services-hospitality-recruitment'],
    },
  },
  {
    slug: 'restaurant',
    summary: 'Waiters, waitresses, supervisors, cashiers and restaurant managers.',
    metaTitle: 'Restaurant Jobs in Kampala and Uganda',
    metaDescription:
      'Restaurant job vacancies in Kampala, with what waiters, waitresses, cashiers, supervisors and managers are expected to do and how to get hired.',
    h1: 'Restaurant jobs in Kampala and Uganda',
    intro: [
      'Restaurant jobs are the vacancies we recruit for most often, in Kololo, Kansanga, Kabalagala, along Entebbe Road and across Kampala. This page lists the restaurant roles open now and explains what each job involves day to day.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'Restaurant roles, from the floor to the office',
        items: [
          {
            title: 'Waiter or waitress',
            text: 'Greet guests, take orders accurately, serve food and drinks, know the menu well enough to recommend dishes, and handle the bill. Speed and a good memory matter.',
          },
          {
            title: 'Cashier',
            text: 'Process payments, including cash and mobile money, issue receipts and balance the till at the end of each shift.',
          },
          {
            title: 'Restaurant supervisor',
            text: 'Run the shift: allocate sections, keep standards, resolve complaints and report to management. Employers look for both service experience and leadership.',
          },
          {
            title: 'Restaurant manager',
            text: 'Responsible for staff, stock, costs, hygiene and customer satisfaction across the whole restaurant.',
          },
        ],
      },
      {
        kind: 'steps',
        heading: 'Getting your first restaurant job',
        items: [
          'List any customer-facing work, even informal: a family shop, events, church catering.',
          'Learn the basics of table service: laying a table, carrying plates, taking an order in sequence.',
          'Apply for roles that train, such as runner, junior waiter or kitchen helper.',
          'Be ready for a trial shift, and treat it as the real interview.',
        ],
      },
      {
        kind: 'text',
        heading: 'Hygiene is part of every restaurant job',
        paragraphs: [
          'Employers expect clean uniforms, clean hands and safe food handling from front-of-house staff as well as the kitchen. Some restaurants ask food handlers for a recent medical certificate; the vacancy will say if it is required.',
        ],
      },
    ],
    employers: {
      heading: 'Need restaurant staff?',
      text: 'We have recruited waiters, waitresses, supervisors, cashiers, chefs and managers for Kampala restaurants. We screen for experience and service standards before you meet anyone.',
      serviceSlug: 'restaurant-staff-recruitment',
    },
    faqs: [
      {
        q: 'Do restaurant jobs pay daily or monthly?',
        a: 'Both exist. Each of our vacancies states the pay and whether it is daily, weekly or monthly when the employer has told us. Confirm it in writing before you start.',
      },
      {
        q: 'What should I wear to a restaurant interview?',
        a: 'Neat, clean and simple clothes, closed shoes and tidy hair. You are showing how you would look in front of customers.',
      },
    ],
    related: {
      industries: ['kitchen', 'bar-and-cafe', 'hospitality'],
      locations: ['kololo', 'kansanga', 'kabalagala', 'kampala'],
      articles: ['restaurant-interview-questions', 'job-description-for-restaurant-staff', 'cv-for-hospitality-jobs'],
    },
  },
  {
    slug: 'kitchen',
    summary: 'Chefs, cooks, kitchen helpers, stewards and pastry staff.',
    metaTitle: 'Chef and Cook Jobs in Uganda: Kitchen Vacancies',
    metaDescription:
      'Chef, cook and kitchen job vacancies in Uganda, and what kitchens expect: local and continental cooking, pastry, food safety and kitchen teamwork.',
    h1: 'Chef, cook and kitchen jobs',
    intro: [
      'Kitchens recruit for very specific skills. A restaurant looking for a local food cook needs something different from one hiring a continental chef or a pastry worker, so the most effective applications say exactly what you can cook.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'Kitchen roles we recruit for',
        items: [
          {
            title: 'Local food cook',
            text: 'Ugandan dishes prepared consistently and in volume: matooke, posho, rice, stews, beans, greens and grilled meats.',
          },
          {
            title: 'Continental chef',
            text: 'International dishes such as pasta, grills, sauces and breakfast menus, usually for restaurants and hotels with a varied menu.',
          },
          {
            title: 'Pastry and bakery',
            text: 'Breads, pastries and cakes. One of our past pastry vacancies specialised in wedding cake decoration.',
          },
          {
            title: 'Kitchen helper and steward',
            text: 'Food preparation, washing up, cleaning and keeping the kitchen organised. The usual way into kitchen work.',
          },
        ],
      },
      {
        kind: 'checklist',
        heading: 'What to put on a kitchen CV',
        items: [
          'The cuisines and dishes you can prepare without supervision.',
          'The type and size of kitchens you have worked in, and how many meals a shift.',
          'Any catering certificate or diploma, and where you trained.',
          'Experience with stock, ordering or costing, if you are applying to lead a kitchen.',
          'Food safety and hygiene training.',
        ],
      },
      {
        kind: 'text',
        heading: 'Expect a cooking test',
        paragraphs: [
          'Many kitchens ask candidates to cook during the interview. Practise the dishes you list on your CV, keep your station clean while you work, and taste as you go. Hygiene and organisation are judged as closely as the food.',
        ],
      },
    ],
    employers: {
      heading: 'Hiring for your kitchen?',
      text: 'Tell us the cuisine, the volume and the level you need, from kitchen helper to head chef. We look for candidates whose experience matches your menu and kitchen size.',
      serviceSlug: 'restaurant-staff-recruitment',
    },
    faqs: [
      {
        q: 'Do I need a certificate to become a chef?',
        a: 'Many employers ask for a certificate in catering or culinary arts, especially for chef roles. Cooks and kitchen helpers are often hired on experience. Each vacancy lists the employer’s requirements.',
      },
      {
        q: 'How do kitchen helpers become cooks?',
        a: 'By learning on the job: preparation, then simple dishes, then a station. Ask to be trained, and keep a reference from each kitchen.',
      },
    ],
    related: {
      industries: ['restaurant', 'hotel', 'hospitality'],
      locations: ['kansanga', 'kabalagala', 'kampala'],
      articles: ['cv-for-hospitality-jobs', 'restaurant-interview-questions'],
    },
  },
  {
    slug: 'bar-and-cafe',
    summary: 'Baristas, bartenders and café staff.',
    metaTitle: 'Barista and Café Jobs in Kampala',
    metaDescription:
      'Barista, bartender and café job vacancies in Kampala, with the coffee and service skills employers test at interview and how to get started.',
    h1: 'Barista, bar and café jobs',
    intro: [
      'Kampala’s café culture has grown, and so has demand for baristas who can make consistent espresso drinks while looking after a busy counter. Bars and lounges need bartenders who are quick, accurate with cash and good with customers.',
    ],
    blocks: [
      {
        kind: 'text',
        heading: 'What a barista job really involves',
        paragraphs: [
          'Our past barista vacancies described the same core work: preparing espresso, cappuccino, latte, americano and other coffee drinks, plus tea, juices, smoothies and milkshakes; operating the espresso machine, grinders and blenders safely; keeping taste, temperature and presentation consistent; and keeping the coffee station clean and stocked.',
          'Just as important is the counter itself: welcoming customers, taking orders, recommending drinks and handling payment, often in the same minute.',
        ],
      },
      {
        kind: 'checklist',
        heading: 'Skills to show at a barista interview',
        lead: 'Employers usually ask you to make drinks. Be ready to:',
        items: [
          'Pull a shot of espresso and explain how you adjust the grind.',
          'Steam milk for a cappuccino and a latte, and explain the difference.',
          'Clean the machine and steam wand properly.',
          'Describe how you handle a queue while keeping quality up.',
        ],
      },
      {
        kind: 'items',
        heading: 'Bar work is a different job',
        items: [
          {
            title: 'Bartender',
            text: 'Serving drinks quickly and accurately, knowing the stock, and handling cash and mobile money without shortages.',
          },
          {
            title: 'Bar or café attendant',
            text: 'Serving tables, clearing, restocking and cleaning. A common way into the trade.',
          },
        ],
      },
    ],
    employers: {
      heading: 'Need a barista or bar staff?',
      text: 'We recruit baristas and bar staff for cafés, restaurants and hotels, and can arrange practical skills checks so you only interview people who can make your drinks to standard.',
      serviceSlug: 'restaurant-staff-recruitment',
    },
    faqs: [
      {
        q: 'How do I become a barista with no experience?',
        a: 'Take a short barista course, practise on a real espresso machine, and apply for café attendant roles where you can learn behind the counter. Our past barista vacancies have asked for experience, so training helps.',
      },
      {
        q: 'Where in Kampala are barista jobs?',
        a: 'Wherever cafés and restaurants cluster, such as Kololo, Kansanga and the city centre. Our own past barista vacancies were in Kansanga and Kampala.',
      },
    ],
    related: {
      industries: ['restaurant', 'hospitality', 'kitchen'],
      locations: ['kololo', 'kansanga', 'kampala'],
      articles: ['restaurant-interview-questions', 'cv-for-hospitality-jobs'],
    },
  },
  {
    slug: 'sales',
    summary: 'Sales executives, field marketers and sales assistants.',
    metaTitle: 'Sales and Marketing Jobs in Uganda',
    metaDescription:
      'Sales job vacancies in Kampala and Uganda, from field marketers to sales executives: what the work involves, how targets work and how to stand out.',
    h1: 'Sales and marketing jobs',
    intro: [
      'Sales is one of the widest doors into work in Uganda: many companies will train people who communicate well and can show they get results. It is also a job judged on numbers, so understand how you will be measured before you accept.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'Common sales roles',
        items: [
          {
            title: 'Field marketer or sales representative',
            text: 'Visiting shops, offices or homes to promote products, collect leads and close sales. Our past field marketing vacancy involved promoting products, conducting field visits and generating leads.',
          },
          {
            title: 'Sales executive',
            text: 'Managing a list of clients or a territory, meeting monthly targets and reporting on sales.',
          },
          {
            title: 'Sales assistant',
            text: 'Serving customers in a shop or showroom, with product knowledge and cash handling.',
          },
          {
            title: 'Business development',
            text: 'Finding new corporate clients and partnerships. Usually needs experience and a track record.',
          },
        ],
      },
      {
        kind: 'checklist',
        heading: 'Questions to ask about any sales job',
        lead: 'Sales pay structures vary. Before accepting, ask:',
        items: [
          'Is there a basic salary, or is pay commission only?',
          'What is the monthly target, and what happens if it is not met?',
          'Who pays for transport, airtime and samples?',
          'Will I ever have to buy stock with my own money? (If yes, be very cautious.)',
        ],
      },
      {
        kind: 'text',
        heading: 'Show results, not adjectives',
        paragraphs: [
          'Every sales CV says “hardworking and target-driven”. Stand out with specifics: how many customers you visited a week, what you sold, by how much you beat a target. Even selling at school, church or in a family business counts if you can describe it.',
        ],
      },
    ],
    employers: {
      heading: 'Building a sales team?',
      text: 'We recruit field marketers, sales executives and sales assistants. Share your product, territory and pay structure, and we will screen for candidates who fit how you sell.',
      serviceSlug: 'general-recruitment',
    },
    faqs: [
      {
        q: 'Are commission-only sales jobs legitimate?',
        a: 'Some are, but they carry risk for you. Be wary of any “job” that requires you to pay a fee or buy stock up front: that is a common scam.',
      },
      {
        q: 'Can fresh graduates get sales jobs?',
        a: 'Yes. Sales is one of the most common first jobs for graduates, because employers can train product knowledge but not attitude.',
      },
    ],
    related: {
      industries: ['retail', 'office-and-administration'],
      locations: ['kampala', 'ntinda', 'mukono'],
      articles: ['jobs-in-uganda-fresh-graduate-jobs', 'jobs-in-uganda-fake-job-scams'],
    },
  },
  {
    slug: 'office-and-administration',
    summary: 'Receptionists, office assistants, administrators and front-desk roles.',
    metaTitle: 'Office and Receptionist Jobs in Kampala',
    metaDescription:
      'Office, administration and receptionist job vacancies in Kampala, with the computer and communication skills employers look for and how to apply.',
    h1: 'Office and administration jobs',
    intro: [
      'Office jobs are among the most searched-for in Kampala, especially receptionist, office assistant and administrator roles. Competition is strong, so practical computer skills and a well-presented application make a real difference.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'Roles in this category',
        items: [
          {
            title: 'Receptionist',
            text: 'The first point of contact: welcoming visitors, answering calls, managing appointments and keeping records. Clinics, schools, hotels, salons and offices all need them.',
          },
          {
            title: 'Office assistant or attendant',
            text: 'Filing, photocopying, errands, deliveries, keeping the office running.',
          },
          {
            title: 'Administrator or secretary',
            text: 'Correspondence, scheduling, data entry, minutes and supporting managers.',
          },
          {
            title: 'Specialist office roles',
            text: 'Some employers use this category for roles such as bank teller or school teacher. The vacancy explains the qualifications the employer requires.',
          },
        ],
      },
      {
        kind: 'checklist',
        heading: 'Skills worth listing',
        items: [
          'Typing speed and accuracy.',
          'Microsoft Word, Excel and email, or Google Docs and Sheets.',
          'Phone manners and clear written English.',
          'Record keeping: visitor books, filing systems, simple spreadsheets.',
          'Languages: English plus Luganda or other local languages.',
        ],
      },
      {
        kind: 'text',
        heading: 'Your application is your first work sample',
        paragraphs: [
          'For an admin job, the way you apply is part of the test. Use a clear email subject with the job title, a short polite message, a correctly named CV file (your name, not “CV final 2”), and no spelling mistakes. Employers notice.',
        ],
      },
    ],
    employers: {
      heading: 'Need a receptionist or office staff?',
      text: 'We recruit front-desk and office support staff, and can test basic computer and communication skills before shortlisting.',
      serviceSlug: 'general-recruitment',
    },
    faqs: [
      {
        q: 'Do receptionist jobs need a degree?',
        a: 'Not usually. Many employers ask for a certificate or diploma and good communication and computer skills. Some, such as hotels or clinics, prefer related training.',
      },
      {
        q: 'How do I apply for an office job by email?',
        a: 'Put the job title in the subject line, write three or four polite sentences saying which role you are applying for and why you fit, and attach your CV as a PDF named with your full name.',
      },
    ],
    related: {
      industries: ['sales', 'retail', 'hotel'],
      locations: ['kampala', 'ntinda', 'wandegeya'],
      articles: ['how-to-find-a-job-in-uganda-2026', 'jobs-in-uganda-fresh-graduate-jobs', 'jobs-in-uganda-bank-jobs'],
    },
  },
  {
    slug: 'cleaning-and-facilities',
    summary: 'Cleaners, housekeeping, office and facilities staff.',
    metaTitle: 'Cleaning Jobs in Kampala and Uganda',
    metaDescription:
      'Cleaning and facilities job vacancies in Kampala, what professional cleaning work involves, and how to show employers you are reliable and trustworthy.',
    h1: 'Cleaning and facilities jobs',
    intro: [
      'Cleaners keep offices, hotels, restaurants, schools and homes running, and good employers treat it as skilled work. Reliability and trust are what get you hired and kept on.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'Where cleaners work',
        items: [
          {
            title: 'Offices and commercial buildings',
            text: 'Daily cleaning of offices, washrooms and common areas, often early morning or after hours.',
          },
          {
            title: 'Hotels',
            text: 'Housekeeping room attendants and public-area cleaners, working to a room checklist.',
          },
          {
            title: 'Restaurants and kitchens',
            text: 'Stewards and cleaners who keep kitchens and dining areas to hygiene standards.',
          },
          {
            title: 'Facilities support',
            text: 'Compound cleaners, gardeners and general maintenance helpers.',
          },
        ],
      },
      {
        kind: 'text',
        heading: 'Safe and professional cleaning',
        paragraphs: [
          'Professional cleaning means using the right product for each surface, never mixing chemicals, wearing gloves, and following a routine so nothing is missed. If you have been trained in any of this, say so on your CV.',
          'Because cleaners often work alone and have access to offices and rooms, employers check references carefully. Keep contact details for every past employer.',
        ],
      },
    ],
    employers: {
      heading: 'Need cleaning or facilities staff?',
      text: 'We recruit cleaners and housekeeping staff and check references before you meet them. For short-term or event cleaning, see our casual staffing service.',
      serviceSlug: 'general-recruitment',
    },
    faqs: [
      {
        q: 'Can I get a cleaning job without experience?',
        a: 'Often yes. Employers look most closely at references, honesty and punctuality. A referee who can vouch for your character helps a lot.',
      },
      {
        q: 'What hours do cleaners work?',
        a: 'Office cleaners often start early or finish late so the work is done outside office hours. Hotel housekeeping works in shifts, including weekends.',
      },
    ],
    related: {
      industries: ['hotel', 'hospitality'],
      locations: ['kampala', 'kololo', 'bugolobi'],
      articles: ['recruitment-services-domestic-workers-kampala', 'jobs-in-uganda-fake-job-scams'],
    },
  },
  {
    slug: 'retail',
    summary: 'Supermarket, shop attendant, cashier and storekeeper jobs.',
    metaTitle: 'Supermarket and Shop Jobs in Kampala',
    metaDescription:
      'Supermarket, shop attendant and cashier vacancies in Kampala and Uganda, and what retail employers look for: honesty with cash, stock care and customer service.',
    h1: 'Supermarket and retail jobs',
    intro: [
      'Supermarkets and shops employ attendants, cashiers, shelf staff and storekeepers across Kampala’s trading centres, from the city centre to Ntinda and Wandegeya. Retail is a common first job, and a good reference from it opens doors elsewhere.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'Retail roles',
        items: [
          {
            title: 'Shop or supermarket attendant',
            text: 'Serving customers, filling shelves, checking prices and expiry dates, keeping the shop floor tidy.',
          },
          {
            title: 'Cashier',
            text: 'Scanning goods, taking cash, card and mobile money payments, and balancing the till at the end of a shift.',
          },
          {
            title: 'Storekeeper',
            text: 'Receiving deliveries, checking quantities against invoices, storing goods and keeping stock records accurate.',
          },
        ],
      },
      {
        kind: 'text',
        heading: 'Trust is the job requirement that matters most',
        paragraphs: [
          'Retail employers handle cash and stock all day, so they look for evidence of honesty: referees, previous cash-handling roles, and a CV with no unexplained gaps. If you have handled money for a family business, a church or a school club, include it.',
          'Expect to stand for long shifts and work weekends and public holidays, which are the busiest days in retail.',
        ],
      },
      {
        kind: 'checklist',
        heading: 'Simple ways to stand out',
        items: [
          'Show you can count change quickly and accurately.',
          'Know how mobile money payments work for the business.',
          'Mention any stock-taking or inventory experience.',
          'Be friendly and patient: retail is customer service first.',
        ],
      },
    ],
    employers: {
      heading: 'Staffing a shop or supermarket?',
      text: 'We recruit shop attendants, cashiers and storekeepers and check references, because honesty with cash and stock is what retail employers need most.',
      serviceSlug: 'general-recruitment',
    },
    faqs: [
      {
        q: 'Are there supermarket jobs for people without experience?',
        a: 'Yes, shelf and attendant roles are common first jobs. Employers look for reliability, honesty and good customer manners.',
      },
      {
        q: 'Do supermarkets ask candidates to pay for uniforms or training?',
        a: 'A genuine employer should not charge you to be hired. Be very cautious of any offer that asks for money before you start.',
      },
    ],
    related: {
      industries: ['sales', 'office-and-administration'],
      locations: ['ntinda', 'kampala', 'wandegeya', 'mukono'],
      articles: ['jobs-in-uganda-fresh-graduate-jobs', 'christmas-jobs-uganda-2026'],
    },
  },
  {
    slug: 'driving-and-delivery',
    summary: 'Private, company and delivery drivers and riders.',
    metaTitle: 'Driver and Delivery Jobs in Uganda',
    metaDescription:
      'Driver and delivery rider job vacancies in Uganda, the permits and records employers check, and how to apply for private, company and delivery driving work.',
    h1: 'Driving and delivery jobs',
    intro: [
      'Driver jobs are among the most searched-for in Uganda. Employers range from families needing a private driver to companies, hotels and restaurants with delivery and transport work. Our past vacancies have included private and company drivers, a restaurant delivery rider and a hotel delivery role.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'Types of driving work',
        items: [
          {
            title: 'Private driver',
            text: 'Driving an individual or family to work, school and appointments, keeping the vehicle clean and maintained, and keeping the family’s schedule and information confidential.',
          },
          {
            title: 'Company or office driver',
            text: 'Transporting staff, documents or goods, keeping logbooks and following company vehicle rules.',
          },
          {
            title: 'Delivery rider or driver',
            text: 'Delivering food or goods on time, handling payments on delivery, and planning routes through traffic.',
          },
        ],
      },
      {
        kind: 'checklist',
        heading: 'What employers check before hiring a driver',
        items: [
          'A valid driving permit for the class of vehicle you will drive.',
          'How many years you have driven, and what kinds of vehicles.',
          'Your knowledge of Kampala routes, and upcountry routes if the job needs it.',
          'References from previous employers you drove for.',
          'Some employers also ask for a police clearance certificate.',
        ],
      },
      {
        kind: 'text',
        heading: 'Basic vehicle care counts',
        paragraphs: [
          'Employers trust drivers with expensive vehicles. At interview, show you check oil, water and tyre pressure, notice warning lights, report problems early and keep the vehicle clean. Our past driver vacancies listed exactly these duties.',
        ],
      },
    ],
    employers: {
      heading: 'Looking for a reliable driver?',
      text: 'We recruit private, company and delivery drivers, and check permits, driving experience and references before introducing candidates.',
      serviceSlug: 'general-recruitment',
    },
    faqs: [
      {
        q: 'Which driving permit do I need?',
        a: 'It depends on the vehicle. Employers state the class they need; make sure your permit is valid and covers that class of vehicle before you apply.',
      },
      {
        q: 'Do delivery riders need their own motorcycle?',
        a: 'Some employers provide one, others expect you to have your own. The vacancy should say, and you should confirm who pays for fuel and repairs.',
      },
    ],
    related: {
      industries: ['restaurant', 'retail'],
      locations: ['kampala', 'mbarara', 'entebbe', 'mukono'],
      articles: ['how-to-find-a-job-in-uganda-2026', 'recruitment-services-background-checks'],
    },
  },
]

export const industryGuideBySlug = new Map(industryGuides.map((g) => [g.slug, g]))
