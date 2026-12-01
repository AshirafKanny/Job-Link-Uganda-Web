import type { LocationGuide } from './types'

/**
 * Location guides. Written individually; see the rules in ./types.ts.
 * Facts used are general and stable (divisions, districts, well-known
 * institutions and roads). No employer is named, because naming a business
 * would suggest it recruits through us.
 */
export const locationGuides: LocationGuide[] = [
  {
    slug: 'kampala',
    group: 'kampala',
    where: 'Capital city: Central, Kawempe, Makindye, Nakawa and Rubaga divisions',
    metaTitle: 'Jobs in Kampala: Vacancies Across the City',
    metaDescription:
      'Current job vacancies in Kampala from Job Link Uganda, plus a practical guide to where the work is across the city’s five divisions and how to apply safely.',
    h1: 'Jobs in Kampala',
    intro: [
      'Kampala is where most formal jobs in Uganda are advertised, from restaurant and hotel work to office, sales and driving roles. It is also where competition is strongest, so a clear CV and a careful search matter more here than anywhere else.',
      'This page lists the Kampala vacancies we are recruiting for right now, and explains how the city’s job market is laid out so you can search with a plan instead of at random.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'How the city’s job market is spread out',
        lead: 'The capital is run by Kampala Capital City Authority and divided into five divisions. Each has a different mix of employers.',
        items: [
          {
            title: 'Central Division',
            text: 'The business district, Nakasero, Kololo and the main markets. Offices, banks, shops, hotels and a large share of restaurant and café work.',
          },
          {
            title: 'Nakawa Division',
            text: 'Ntinda, Bugolobi, Naguru, Kyambogo and Luzira, with the Industrial Area close by. Shopping centres, residential estates, warehouses and factories.',
          },
          {
            title: 'Makindye Division',
            text: 'Kansanga, Kabalagala, Muyenga and the Ggaba Road corridor. Restaurants, bars, hostels and evening hospitality work.',
          },
          {
            title: 'Kawempe and Rubaga divisions',
            text: 'Large residential areas to the north and west, with busy trading centres, schools, clinics and small businesses.',
          },
        ],
      },
      {
        kind: 'text',
        heading: 'What Kampala employers usually ask for',
        paragraphs: [
          'For most service jobs, employers in Kampala look first at relevant experience, how you present yourself, and whether you can start soon and get to work on time every day. A short, honest CV with a working phone number and two referees who will answer their phones goes a long way.',
          'Many roles, especially in hospitality, involve early starts, late finishes and weekend shifts. Before you apply, work out how you would travel to and from that area at those hours, because employers will ask.',
        ],
      },
      {
        kind: 'checklist',
        heading: 'Before you apply for a job in Kampala',
        items: [
          'Read the whole advert, including the closing date and how to apply.',
          'Send your CV in the way the advert asks, with the job title in the subject line.',
          'Never pay anyone to be shortlisted, interviewed or “secure” a job.',
          'Check that the contact details belong to the recruiter, and ask us if in doubt.',
          'Keep a record of every application: date, role, area and contact.',
        ],
      },
    ],
    employers: {
      heading: 'Recruiting staff in Kampala?',
      text: 'We recruit for restaurants, hotels and other businesses across Kampala. Tell us the role, the area and when you need someone to start, and we will shortlist candidates who can realistically reach your workplace.',
      serviceSlug: 'general-recruitment',
    },
    faqs: [
      {
        q: 'How often are new Kampala vacancies added?',
        a: 'Whenever an employer instructs us. We only publish roles we are recruiting for, so the number changes from week to week. Vacancies close automatically on their closing date.',
      },
      {
        q: 'Do I have to live in Kampala to apply?',
        a: 'No, but you should be able to reach the workplace reliably for the hours the job needs. Mention where you are based in your application.',
      },
    ],
    related: {
      locations: ['ntinda', 'kololo', 'bugolobi', 'kansanga', 'entebbe', 'mukono'],
      industries: ['hospitality', 'office-and-administration', 'sales', 'retail'],
      articles: ['how-to-find-a-job-in-uganda-2026', 'jobs-in-uganda-kampala-jobs-today', 'jobs-in-uganda-fake-job-scams'],
    },
  },
  {
    slug: 'ntinda',
    group: 'kampala',
    where: 'Nakawa Division, north-east Kampala',
    metaTitle: 'Jobs in Ntinda: Shops, Offices and Cafés',
    metaDescription:
      'Looking for work in Ntinda? See current vacancies and which jobs Ntinda’s supermarkets, shops, restaurants and offices usually recruit for.',
    h1: 'Jobs in Ntinda',
    intro: [
      'Ntinda is one of north-east Kampala’s busiest trading centres, in Nakawa Division. Its main roads are lined with supermarkets, shops, restaurants, salons, pharmacies and small offices, surrounded by residential neighbourhoods such as Kiwatule, Kigoowa, Naguru and Bukoto.',
    ],
    blocks: [
      {
        kind: 'text',
        heading: 'A retail and service centre',
        paragraphs: [
          'Most work in Ntinda is customer-facing. People searching for jobs here are usually looking for supermarket and shop work, receptionist and front-desk jobs, and restaurant and café roles, and those are the kinds of businesses that fill the trading centre.',
          'Because the area serves the large residential neighbourhoods around it, trade is busiest in the evenings and at weekends. Expect shift work, and expect employers to ask whether you can work those hours.',
        ],
      },
      {
        kind: 'items',
        heading: 'Jobs people commonly look for in Ntinda',
        items: [
          {
            title: 'Supermarket and shop attendants',
            text: 'Shelf filling, serving customers, handling a till and keeping stock tidy. Numeracy and honesty with cash are checked closely.',
          },
          {
            title: 'Receptionists',
            text: 'Clinics, salons, schools and offices need someone to welcome visitors, answer phones and keep records. Clear spoken English and Luganda both help.',
          },
          {
            title: 'Waiters, waitresses and baristas',
            text: 'Restaurants and cafés serving residents and office workers, often with evening and weekend shifts.',
          },
        ],
      },
      {
        kind: 'checklist',
        heading: 'Getting a job in Ntinda',
        lead: 'Small, busy businesses decide quickly. These details make a difference.',
        items: [
          'Say clearly that you live nearby or how you will travel, if you are not local.',
          'For till and shop work, mention any cash-handling experience, even from a family business.',
          'For receptionist roles, include basic computer skills such as typing, email and spreadsheets.',
          'Keep your phone on after applying: shortlisted candidates are often called the same week.',
        ],
      },
    ],
    employers: {
      heading: 'Need staff for a business in Ntinda?',
      text: 'We recruit shop, reception and hospitality staff for businesses in and around Ntinda. Send us the role and the shifts, and we will look for candidates who can reach you at those times.',
      serviceSlug: 'general-recruitment',
    },
    faqs: [
      {
        q: 'Are there part-time jobs in Ntinda?',
        a: 'Some shops, cafés and restaurants hire for weekend or evening shifts. When we recruit for one, the vacancy states the working hours and job type.',
      },
      {
        q: 'Which areas are close enough to work in Ntinda?',
        a: 'Kiwatule, Kigoowa, Naguru, Bukoto and Kyambogo are nearby. Kireka and Kira are further out but commutable for many people.',
      },
    ],
    related: {
      locations: ['kampala', 'bugolobi', 'kololo', 'mukono'],
      industries: ['retail', 'office-and-administration', 'restaurant'],
      articles: ['how-to-find-a-job-in-uganda-2026', 'jobs-in-uganda-fresh-graduate-jobs'],
    },
  },
  {
    slug: 'kololo',
    group: 'kampala',
    where: 'Kampala Central Division, east of the city centre',
    metaTitle: 'Jobs in Kololo: Restaurants, Cafés, Hotels',
    metaDescription:
      'Current vacancies in Kololo, Kampala, and a guide to the work this area is known for: restaurants, cafés, hotels, offices and private households.',
    h1: 'Jobs in Kololo',
    intro: [
      'Kololo is a hill in Kampala’s Central Division, just east of the city centre. It is one of the city’s most established upmarket areas: home to embassies and diplomatic residences, offices, hotels, and many of Kampala’s better-known restaurants and cafés.',
      'That mix shapes the work available. Hospitality employers here expect polished service, and households in the area employ domestic staff.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'Who employs people in Kololo',
        items: [
          {
            title: 'Restaurants, cafés and bars',
            text: 'Waiters, waitresses, baristas, bartenders and kitchen staff, often serving international customers. Several of our past restaurant vacancies were in Kololo.',
          },
          {
            title: 'Hotels and serviced apartments',
            text: 'Front desk, housekeeping, food and beverage and maintenance roles.',
          },
          {
            title: 'Offices and organisations',
            text: 'Receptionists, office assistants, drivers and cleaners for offices and embassies.',
          },
          {
            title: 'Private households',
            text: 'Nannies, housekeepers, cooks and drivers. Agree duties, hours and pay in writing before you start.',
          },
        ],
      },
      {
        kind: 'text',
        heading: 'Standards are high, and that works in your favour',
        paragraphs: [
          'Employers in Kololo tend to be specific about presentation, punctuality and spoken English, because many of their customers or households are international. If you have worked in a busy hotel or restaurant before, say exactly where, for how long, and what you did: table numbers, covers per shift, coffee drinks you can make.',
          'For a barista or café job, practical skill counts more than certificates. Expect to be asked to make drinks during the interview. For household roles, references from previous families are usually the deciding factor.',
        ],
      },
    ],
    employers: {
      heading: 'Hiring for a restaurant, café or hotel in Kololo?',
      text: 'Hospitality recruitment is our main focus. We screen candidates for service standards and experience before we introduce them, so you interview people who are ready for a demanding venue.',
      serviceSlug: 'hospitality-recruitment',
    },
    faqs: [
      {
        q: 'Do Kololo restaurants hire people without experience?',
        a: 'Some take trainees for roles such as runner, kitchen helper or junior waiter, but most ask for experience. A short hospitality course and any service experience help you get started.',
      },
      {
        q: 'How do I stay safe applying for nanny or housekeeper jobs?',
        a: 'Meet the family, agree the duties, hours, pay and days off in writing, and never pay a broker for the job. Our recruitment safety guide explains the warning signs.',
      },
    ],
    related: {
      locations: ['kampala', 'bugolobi', 'ntinda', 'kabalagala'],
      industries: ['restaurant', 'bar-and-cafe', 'hotel', 'cleaning-and-facilities'],
      articles: ['recruitment-services-domestic-workers-kampala', 'restaurant-interview-questions', 'cv-for-hospitality-jobs'],
    },
  },
  {
    slug: 'bugolobi',
    group: 'kampala',
    where: 'Nakawa Division, east Kampala',
    metaTitle: 'Jobs in Bugolobi and the Industrial Area',
    metaDescription:
      'Vacancies in Bugolobi from Job Link Uganda, with a guide to work in the area and nearby: hotels, restaurants, shops and the Industrial Area towards Luzira.',
    h1: 'Jobs in Bugolobi',
    intro: [
      'Bugolobi is a residential and commercial area in Nakawa Division, east Kampala, between Mbuya and the road to Luzira and Port Bell. It has its own market, shops, restaurants and small hotels, and it sits next to the Industrial Area, one of Kampala’s main concentrations of factories and warehouses.',
    ],
    blocks: [
      {
        kind: 'text',
        heading: 'Two kinds of work side by side',
        paragraphs: [
          'Bugolobi itself is mostly service work: restaurants, guest houses and hotels, supermarkets, salons and offices serving the people who live in its flats and estates. Waiter, waitress and hotel jobs are among the most searched-for roles here.',
          'A short distance away, the Industrial Area offers a different kind of job: machine operators, packers, storekeepers, drivers and loaders. These roles usually involve shifts and physical work, and employers often check references carefully because of stock and equipment.',
        ],
      },
      {
        kind: 'items',
        heading: 'Matching your experience to the area',
        items: [
          {
            title: 'If you have hospitality experience',
            text: 'Look at hotel and restaurant roles in Bugolobi and nearby Mbuya and Nakawa. Mention any experience with breakfast service or room service, which small hotels value.',
          },
          {
            title: 'If you have warehouse or factory experience',
            text: 'Highlight stock counts, safety practices, forklift or machine experience, and the shifts you have worked.',
          },
          {
            title: 'If you are just starting out',
            text: 'Kitchen helper, cleaner, packer and shop attendant roles are common first jobs. Show reliability: referees, punctuality, and willingness to learn.',
          },
        ],
      },
    ],
    employers: {
      heading: 'Recruiting in Bugolobi or the Industrial Area?',
      text: 'We recruit hotel, restaurant and general staff for businesses in east Kampala. Tell us the shifts and any safety or permit requirements, and we will screen for them before you interview anyone.',
      serviceSlug: 'hotel-staff-recruitment',
    },
    faqs: [
      {
        q: 'Is the Industrial Area part of Bugolobi?',
        a: 'No. It is a separate area next to Bugolobi, on the city-centre side. Many people who work there live in or travel through Bugolobi.',
      },
      {
        q: 'What should I bring to an interview for a factory or warehouse job?',
        a: 'Your CV, national ID, copies of any certificates and the contacts of previous supervisors. Ask in advance whether there is a practical test.',
      },
    ],
    related: {
      locations: ['kampala', 'ntinda', 'kololo', 'mukono'],
      industries: ['hotel', 'restaurant', 'driving-and-delivery', 'cleaning-and-facilities'],
      articles: ['jobs-in-uganda-hotel-hospitality-jobs-kampala', 'cv-for-hospitality-jobs'],
    },
  },
  {
    slug: 'wandegeya',
    group: 'kampala',
    where: 'North of the city centre, beside Makerere University',
    metaTitle: 'Jobs in Wandegeya: Part-Time and First Jobs',
    metaDescription:
      'Vacancies in Wandegeya and a guide for students and graduates looking for part-time work, first jobs and service roles near Makerere University.',
    h1: 'Jobs in Wandegeya',
    intro: [
      'Wandegeya is the busy trading area beside Makerere University, north of the city centre and close to Mulago. It is shaped by students: hostels, eateries, stationery and printing shops, mobile money and phone shops, and a large market.',
      'Many people searching for jobs in Wandegeya are students or recent graduates looking for part-time work or a first job that fits around their studies.',
    ],
    blocks: [
      {
        kind: 'steps',
        heading: 'Finding work as a student or recent graduate',
        lead: 'A practical order of attack if you have little or no work experience.',
        items: [
          'Write a one-page CV that leads with your course, practical skills (computer, languages, driving) and any volunteering or campus roles.',
          'Decide which hours you can really work around lectures, and say so in your application. Employers value honesty about availability.',
          'Apply for roles that reward reliability more than experience: waiter or waitress, receptionist, shop attendant, data entry, printing and photocopy work.',
          'Ask a lecturer, guild leader or former supervisor to act as a referee, and warn them before you list them.',
          'Use your first job to collect a reference. It matters more than the pay at this stage.',
        ],
      },
      {
        kind: 'text',
        heading: 'Watch out for “jobs” that ask you to pay',
        paragraphs: [
          'Student areas attract fake offers: registration fees for jobs that do not exist, “marketing” roles where you must buy stock first, and agents promising work abroad. A genuine employer or recruiter does not charge you to apply or to be interviewed.',
        ],
      },
    ],
    employers: {
      heading: 'Looking for part-time or entry-level staff?',
      text: 'Students and graduates around Makerere can be a good fit for service roles with flexible shifts. We can recruit and screen them for you, including checking availability against your rota.',
      serviceSlug: 'general-recruitment',
    },
    faqs: [
      {
        q: 'Can I work while studying at Makerere?',
        a: 'Many students do, usually in evening or weekend shifts. Choose hours you can keep during exams, and tell the employer about busy academic periods up front.',
      },
      {
        q: 'Do you have internships?',
        a: 'We publish vacancies that employers ask us to fill; internships appear only when an employer requests one. Our internships guide explains where Ugandan students usually find them.',
      },
    ],
    related: {
      locations: ['kampala', 'kololo', 'ntinda'],
      industries: ['restaurant', 'office-and-administration', 'retail'],
      articles: ['jobs-in-uganda-fresh-graduate-jobs', 'jobs-in-uganda-internships', 'jobs-in-uganda-fake-job-scams'],
    },
  },
  {
    slug: 'kansanga',
    group: 'kampala',
    where: 'Makindye Division, on Ggaba Road',
    metaTitle: 'Jobs in Kansanga: Restaurants and Bakeries',
    metaDescription:
      'Current vacancies in Kansanga on Ggaba Road, and what restaurants, bakeries, bars and other employers along this busy corridor look for in staff.',
    h1: 'Jobs in Kansanga',
    intro: [
      'Kansanga lies on Ggaba Road in Makindye Division, south-east Kampala, between Kabalagala and Ggaba. Kampala International University has its main campus here, and the road is lined with restaurants, bakeries, bars, hostels, shops and garages.',
      'Kansanga has been one of our most active recruitment areas, with past vacancies for baristas, waitresses, pastry staff, a storekeeper and a continental chef.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'The kinds of roles Kansanga employers recruit for',
        items: [
          {
            title: 'Front of house',
            text: 'Waiters, waitresses and baristas for restaurants and cafés that are busy from lunch into the night.',
          },
          {
            title: 'Kitchen and bakery',
            text: 'Cooks, chefs, kitchen helpers and pastry workers. Bakery roles may ask for cake decoration or bread production skills.',
          },
          {
            title: 'Stores and support',
            text: 'Storekeepers who can receive and issue stock and keep accurate records, plus cleaners and security staff.',
          },
        ],
      },
      {
        kind: 'text',
        heading: 'Working on Ggaba Road',
        paragraphs: [
          'Hospitality businesses along Ggaba Road do much of their trade in the evening, so late shifts are normal. Ask how staff get home after closing and whether the employer helps with transport, before you accept.',
          'With a large student population nearby, entry-level roles attract many applicants. Experience you can describe precisely, such as the drinks you can prepare, the dishes you cook or the stock system you used, helps you stand out.',
        ],
      },
    ],
    employers: {
      heading: 'Running a restaurant or bakery in Kansanga?',
      text: 'We have recruited front-of-house, kitchen and stores staff for Kansanga businesses. Tell us what you need, and we will send you screened candidates rather than a pile of CVs.',
      serviceSlug: 'restaurant-staff-recruitment',
    },
    faqs: [
      {
        q: 'Are Kansanga jobs suitable for KIU students?',
        a: 'Some are, particularly evening and weekend shifts in cafés and restaurants. Full-time roles expect you to be available for the whole rota.',
      },
      {
        q: 'What does a storekeeper job involve?',
        a: 'Receiving deliveries, checking quantities, storing items correctly, issuing stock to the kitchen or bar and keeping records that balance. Employers look for accuracy and honesty.',
      },
    ],
    related: {
      locations: ['kabalagala', 'kampala', 'entebbe'],
      industries: ['restaurant', 'kitchen', 'bar-and-cafe'],
      articles: ['restaurant-interview-questions', 'cv-for-hospitality-jobs'],
    },
  },
  {
    slug: 'kabalagala',
    group: 'kampala',
    where: 'Makindye Division, on Ggaba Road near Nsambya and Muyenga',
    metaTitle: 'Jobs in Kabalagala: Bar and Restaurant Work',
    metaDescription:
      'Vacancies in Kabalagala and an honest guide to the area’s hospitality jobs: bar and restaurant work, night shifts, and how to judge an offer before you accept.',
    h1: 'Jobs in Kabalagala',
    intro: [
      'Kabalagala is on Ggaba Road in Makindye Division, below Muyenga hill and close to Nsambya. It is one of Kampala’s best-known nightlife areas, with bars, restaurants, lodges and fast-food places that stay open late.',
    ],
    blocks: [
      {
        kind: 'text',
        heading: 'Most work here is evening and night work',
        paragraphs: [
          'Hospitality is the main employer: waitresses and waiters, bartenders, cooks, cashiers and security staff. Our past Kabalagala vacancies have included waitress and continental chef roles.',
          'Night work can be a good opportunity, but it calls for more care than daytime jobs. Make sure you understand the hours, the pay, and how you will get home safely before you accept.',
        ],
      },
      {
        kind: 'checklist',
        heading: 'Questions to ask before accepting a bar or restaurant job',
        items: [
          'What are the exact working hours, and how many days off each week?',
          'Is pay daily, weekly or monthly, and is it confirmed in writing?',
          'Who covers breakages or cash shortages?',
          'Is there transport or a safe arrangement for staff leaving late?',
          'Is there a probation period, and how long is it?',
        ],
      },
      {
        kind: 'text',
        heading: 'Know what is not acceptable',
        paragraphs: [
          'A genuine hospitality job is about serving food and drinks. If an “employer” asks for money to hire you, describes the job vaguely, or expects anything beyond the duties of the role, walk away and tell us.',
        ],
      },
    ],
    employers: {
      heading: 'Need reliable staff for late trading hours?',
      text: 'We recruit waiters, bar staff, cooks and cashiers for Kabalagala businesses and check references before you meet anyone, because honesty with cash and stock matters most in late-night trade.',
      serviceSlug: 'restaurant-staff-recruitment',
    },
    faqs: [
      {
        q: 'Is Kabalagala the same as Kansanga?',
        a: 'They are neighbouring areas on Ggaba Road, both in Makindye Division. Kabalagala is closer to the city, Kansanga further south towards Ggaba.',
      },
      {
        q: 'Do I need experience to work in a bar?',
        a: 'Often not for junior roles, but employers value people who can handle cash accurately and stay calm with customers. Any cashier or service experience helps.',
      },
    ],
    related: {
      locations: ['kansanga', 'kampala', 'kololo'],
      industries: ['restaurant', 'bar-and-cafe', 'kitchen'],
      articles: ['jobs-in-uganda-fake-job-scams', 'restaurant-interview-questions'],
    },
  },
  {
    slug: 'entebbe',
    group: 'greater-kampala',
    where: 'Wakiso District, on Lake Victoria, south of Kampala',
    metaTitle: 'Jobs in Entebbe: Hotel and Tourism Work',
    metaDescription:
      'Vacancies in Entebbe and a guide to its job market: lakeside hotels and tourism, airport-area services, government offices, and commuting from Kampala.',
    h1: 'Jobs in Entebbe',
    intro: [
      'Entebbe is a town on the shores of Lake Victoria in Wakiso District, south of Kampala. It is home to Uganda’s main international airport and State House, and it has a long-established hotel and tourism trade that serves travellers arriving in and leaving the country.',
      'Note that Entebbe Road, where some of our vacancies are based, is the highway corridor out of Kampala, not Entebbe town itself. Check the location on each vacancy.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'Where the work is',
        items: [
          {
            title: 'Hotels, resorts and guest houses',
            text: 'Front desk, housekeeping, waiting staff, chefs and maintenance. Lakeside venues also host weddings and conferences, which bring event work.',
          },
          {
            title: 'Travel and airport-area services',
            text: 'Transport, cargo, catering and hospitality businesses that serve the airport. Jobs inside the airport itself are recruited through the operators and need security clearance.',
          },
          {
            title: 'Tourism and leisure',
            text: 'Tour drivers, guides and staff for leisure and conservation attractions near the lake.',
          },
          {
            title: 'Government and institutions',
            text: 'Entebbe hosts several government bodies and their offices, which recruit through official channels such as public service adverts.',
          },
        ],
      },
      {
        kind: 'text',
        heading: 'Living in Kampala and working in Entebbe',
        paragraphs: [
          'The Kampala–Entebbe Expressway has made the journey quicker for people with transport, but daily commuting by taxi still takes time and money. Hotel shifts often start early or finish late, so employers here may prefer candidates who live in Entebbe, Kajjansi or Abaita Ababiri. Say where you live and how you would travel.',
          'Hotel employers value guest-service experience, spoken English and presentation. Any experience with tourists, conference service or airport transfers is worth mentioning specifically.',
        ],
      },
    ],
    employers: {
      heading: 'Recruiting for a hotel or venue in Entebbe?',
      text: 'We recruit hotel and restaurant staff and can focus the search on candidates who live within reach of Entebbe, so shift start times are realistic from day one.',
      serviceSlug: 'hotel-staff-recruitment',
    },
    faqs: [
      {
        q: 'Can you get me a job at Entebbe airport?',
        a: 'We do not recruit for roles inside the airport. Those are filled by the airport operator and companies licensed to work there, through their own adverts and security vetting. Be wary of anyone who charges money to “connect” you to airport jobs.',
      },
      {
        q: 'Are there hotel jobs in Entebbe for people without experience?',
        a: 'Some hotels take trainees in housekeeping, kitchen or service roles. Hospitality training and a reference from any customer-facing work improve your chances.',
      },
    ],
    related: {
      locations: ['kampala', 'kansanga', 'mukono'],
      industries: ['hotel', 'hospitality', 'driving-and-delivery'],
      articles: ['jobs-in-uganda-hotel-hospitality-jobs-kampala', 'jobs-in-uganda-government-jobs'],
    },
  },
  {
    slug: 'mukono',
    group: 'greater-kampala',
    where: 'Mukono District, east of Kampala on the Jinja road',
    metaTitle: 'Jobs in Mukono: Town and Industrial Park',
    metaDescription:
      'Vacancies in Mukono and a guide to work in Mukono town and along the Kampala–Jinja road: factories, schools, shops, hotels and how to apply.',
    h1: 'Jobs in Mukono',
    intro: [
      'Mukono is the main town of Mukono District, east of Kampala on the Kampala–Jinja highway. It is home to Uganda Christian University, and the district includes the Namanve industrial park and fast-growing areas such as Seeta along the highway.',
    ],
    blocks: [
      {
        kind: 'text',
        heading: 'A town with three job markets',
        paragraphs: [
          'Mukono town has the work you would expect of a busy district centre: shops, supermarkets, restaurants, hotels, banks, clinics and schools, plus businesses that serve the university and its students.',
          'Towards Kampala, the industrial park at Namanve and the businesses along the highway employ machine operators, packers, storekeepers, drivers, security and cleaning staff.',
          'And because of its schools, colleges and the university, education and administration roles are a larger part of the local market than in many towns.',
        ],
      },
      {
        kind: 'checklist',
        heading: 'Tips for Mukono job seekers',
        items: [
          'Factory and warehouse roles often run in shifts. Check the start and finish times and how you will travel.',
          'District local government jobs are advertised publicly and applied for through official channels, never through agents.',
          'For roles in town, local knowledge and Luganda are an advantage worth mentioning.',
          'If you are a UCU student or graduate, mention your course and any practical placements.',
        ],
      },
    ],
    employers: {
      heading: 'Hiring in Mukono or along the Jinja road?',
      text: 'We recruit hospitality and general staff for employers east of Kampala. Tell us the role, the shift pattern and where staff will report, and we will screen candidates who can get there reliably.',
      serviceSlug: 'general-recruitment',
    },
    faqs: [
      {
        q: 'Where are Mukono District Local Government jobs advertised?',
        a: 'Through official public service adverts and the district’s own notices. Our guide to government jobs explains how public service recruitment works and how to avoid fake adverts.',
      },
      {
        q: 'Is Seeta part of Mukono?',
        a: 'Yes. Seeta is on the Kampala–Jinja highway within Mukono District, between Namanve and Mukono town.',
      },
    ],
    related: {
      locations: ['kampala', 'ntinda', 'bugolobi'],
      industries: ['retail', 'driving-and-delivery', 'office-and-administration'],
      articles: ['jobs-in-uganda-government-jobs', 'jobs-in-uganda-public-service-commission-portal'],
    },
  },
  {
    slug: 'mbarara',
    group: 'upcountry',
    where: 'Mbarara City, Western Uganda',
    metaTitle: 'Jobs in Mbarara and Western Uganda',
    metaDescription:
      'Vacancies in Mbarara and a guide to finding work in western Uganda’s main commercial city, from hotels and retail to driving and household jobs.',
    h1: 'Jobs in Mbarara',
    intro: [
      'Mbarara is the main city of western Uganda and the region’s commercial centre, on the road from Kampala through Masaka. It has a university (Mbarara University of Science and Technology), a regional referral hospital, bank branches, wholesale traders, hotels and a large agricultural economy around it, especially dairy.',
      'Most of our recruitment is in Kampala, but employers also ask us to fill roles in Mbarara and the wider west; we have recruited a private driver in Mbarara and a resort manager in Kazo.',
    ],
    blocks: [
      {
        kind: 'items',
        heading: 'Common kinds of work in and around Mbarara',
        items: [
          {
            title: 'Trade and retail',
            text: 'Shop and supermarket staff, cashiers and storekeepers for the city’s wholesale and retail businesses.',
          },
          {
            title: 'Hotels and hospitality',
            text: 'Hotels serve business travellers, conferences and tourists heading to western parks.',
          },
          {
            title: 'Driving and transport',
            text: 'Private, company and delivery drivers. Long-distance routes to Kampala and the west are common.',
          },
          {
            title: 'Agriculture and processing',
            text: 'Farm management, dairy and processing roles in the surrounding districts.',
          },
        ],
      },
      {
        kind: 'text',
        heading: 'Applying for a job in Mbarara from elsewhere',
        paragraphs: [
          'If you are not from the area, explain why you want to work in Mbarara and whether you can relocate. Employers outside Kampala want to know you will stay. For senior roles, they may ask about Runyankore or knowledge of the region.',
        ],
      },
    ],
    employers: {
      heading: 'Recruiting in western Uganda?',
      text: 'We can recruit for employers outside Kampala, including Mbarara and nearby districts. Tell us the role and the location, and whether you can offer accommodation, which affects who can take the job.',
      serviceSlug: 'general-recruitment',
    },
    faqs: [
      {
        q: 'Do you have an office in Mbarara?',
        a: 'No. Our office is on Lukuli Road in Kampala. We recruit for Mbarara roles remotely and by phone, and arrange interviews with the employer.',
      },
      {
        q: 'Is Mbarara a city?',
        a: 'Yes. Mbarara became a city in 2020, as one of the regional cities created at that time.',
      },
    ],
    related: {
      locations: ['kampala', 'entebbe'],
      industries: ['driving-and-delivery', 'hotel', 'retail'],
      articles: ['how-to-find-a-job-in-uganda-2026', 'jobs-in-uganda-fresh-graduate-jobs'],
    },
  },
]

export const locationGuideBySlug = new Map(locationGuides.map((g) => [g.slug, g]))
