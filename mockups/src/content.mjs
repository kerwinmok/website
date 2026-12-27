// everything the mockups say, in one place, so each design shows the same info
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

export const projects = JSON.parse(read('../../public/data/projects.json')).map((project) => ({
    ...project,
    day: project.date.slice(0, 10),
    when: new Date(project.date)
        .toLocaleDateString('en-CA', { month: 'short', year: 'numeric', timeZone: 'UTC' })
        .replace('.', '')
        .toLowerCase()
}));

export const about = {
    name: 'Kerwin Mok',
    headline: '3rd year SFU Computer Science Student.',
    text: 'I am Kerwin. I enjoy creating software. Outside of coding I like photography and riding my motorcycle.'
};

export const motorcycle = {
    name: 'Triumph Daytona 675R, 2016',
    parts: [
        ['engine', 'Engine', [
            ['Layout', '675cc inline triple, 12 valves'],
            ['Power', '126 hp at 12,500 rpm'],
            ['Torque', '74 Nm at 11,900 rpm'],
            ['Redline', '14,400 rpm'],
            ['Bore and stroke', '76.0 × 49.6 mm'],
            ['Clutch', 'Slip-assist, with quickshifter']
        ]],
        ['suspension', 'Suspension', [
            ['Front', 'Öhlins NIX30 43 mm upside-down fork'],
            ['Front travel', '120 mm'],
            ['Rear', 'Öhlins TTX36 shock'],
            ['Rear travel', '133 mm']
        ]],
        ['brakes', 'Brakes', [
            ['Front discs', 'Two, 310 mm'],
            ['Front calipers', 'Brembo 4-piston radial monobloc'],
            ['Rear', '220 mm disc, Brembo single-piston caliper'],
            ['ABS', 'Can be switched off']
        ]],
        ['tires', 'Tires', [
            ['Type', 'Pirelli Diablo Supercorsa SP'],
            ['Front', '120/70 ZR17'],
            ['Rear', '180/55 ZR17']
        ]],
        ['exhaust', 'Exhaust', [
            ['System', 'Stainless steel 3-into-1'],
            ['Silencer', 'Under the engine, to keep the weight central']
        ]],
        ['tank', 'Fuel tank', [
            ['Capacity', '17.4 L (4.6 US gallons)'],
            ['Material', 'Steel']
        ]]
    ]
};

export const awards = [
    {
        when: 'nov 2026',
        day: '2026-11-16',
        event: 'Fall Hacks 2026, hosted by Major League Hacking',
        title: 'Surge sponsor track subcategory winner',
        name: 'FridgeMates',
        text: 'Won the Surge sponsor track for FridgeMates, a food tracking app that turns groceries into characters to cut down on everyday food waste. Handled app logic and the pitch.',
        links: [
            ['devpost', 'https://devpost.com/software/fridgemates'],
            ['mlh submission', 'https://www.mlh.com/events/fall-hacks-2026/submissions/01a1b8c0-6c68-f9af-ce15-bd29f6a6a409'],
            ['view repository', 'https://github.com/Rainier-Ordinario/FridgeMates']
        ]
    },
    {
        when: '2021',
        day: '2021-06-01',
        event: 'British Columbia Student Film Festival, Templeton Secondary School',
        title: '1st place junior music video',
        name: 'Thinking Bout the Past',
        text: 'Won 1st place in the Junior Music Video category for Thinking Bout the Past with Cian Miller at the 2021 BC Student Film Festival.',
        links: [
            ['2021 bc student film festival', 'https://youtu.be/mhDOJAt2Kyg?si=mzHODdBK1-E6U1BX&t=522'],
            ['bcsff website', 'https://www.bcsff.com/']
        ]
    }
];

// months are inclusive starts and exclusive ends, the same way the live timeline counts them
export const jobs = [
    {
        id: 'bmw',
        role: 'Service Coordinator',
        place: 'The BMW Store',
        address: '1740 West 5th Ave, Vancouver, BC V6J\u00a01P2',
        dates: ['aug 2026 - present'],
        spans: [['2026-08', null]],
        text: 'Handled high-volume calls, scheduled service appointments around advisor availability and shop capacity, and kept advisors, technicians, and departments in sync.'
    },
    {
        id: 'staples',
        role: 'Copy Centre Representative',
        place: 'Staples Canada',
        address: '1055 West Georgia St, Vancouver, BC V6E\u00a03P3',
        dates: ['feb 2023 - aug 2024', 'aug 2025 - present'],
        spans: [['2023-02', '2024-08'], ['2025-08', null]],
        text: 'Coordinated with five shipping couriers on delivery and pricing, produced custom print materials, processed passport and ID photos to international sizing standards, and balanced print production and troubleshooting.'
    },
    {
        id: 'supervalu',
        role: 'Deli & Food Prep Associate',
        place: 'SuperValu (Freshmart)',
        address: '1645 E 1st Ave, Vancouver, BC V5N\u00a01A8',
        dates: ['aug 2022 - feb 2023'],
        spans: [['2022-08', '2023-02']],
        text: 'Prepared deli meats, cheeses, and 20+ sandwich varieties for customer orders and bulk shelf production while maintaining speed and product consistency.'
    },
    {
        id: 'aw',
        role: 'Crew Member',
        place: 'A&W Canada',
        address: '2033 E Hastings St, Vancouver, BC V5L\u00a01T9',
        dates: ['aug 2021 - apr 2022', 'may 2025 - aug 2025', 'may 2026 - sep 2026'],
        spans: [['2021-08', '2022-04'], ['2025-05', '2025-08'], ['2026-05', '2026-09']],
        text: 'Worked efficiently under pressure while maintaining a 1:36 average order wait time and consistent cleanliness and task priority.'
    }
];

export const now = '2026-12';
export const monthNumber = (month) => {
    const [year, number] = (month || now).split('-').map(Number);
    return year * 12 + number;
};
for (const job of jobs) {
    job.months = job.spans.reduce((sum, [from, to]) => sum + monthNumber(to) - monthNumber(from), 0);
}

export const photos = [
    { name: 'gsx250r-road', alt: 'Black GSX250R parked on a wet road at night with traffic blurring past' },
    { name: 'gsx250r-cat-1', alt: 'White cat sitting on the seat of a GSX250R in an empty parking lot' },
    { name: 'gsx250r-cat-2', alt: 'White cat looking off to the side from the seat of a GSX250R' }
];

export const contact = [
    ['email', 'kerwinmok@gmail.com', 'mailto:kerwinmok@gmail.com'],
    ['github', 'github.com/kerwinmok', 'https://github.com/kerwinmok'],
    ['linkedin', 'linkedin.com/in/kerwin-mok-51095b324', 'https://www.linkedin.com/in/kerwin-mok-51095b324/'],
    ['devpost', 'devpost.com/kerwinmok', 'https://devpost.com/kerwinmok']
];
