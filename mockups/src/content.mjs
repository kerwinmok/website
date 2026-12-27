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

