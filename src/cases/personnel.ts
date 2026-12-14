export type PersonnelRecord = {
    id: string;
    name: string;
    role: string;
    department: string;
    employeeId: string;
    initials: string;
    description: string;
    portrait: string;
    clearance: string;
};

export const personnel: PersonnelRecord[] = [
    {
        id: 'mira',
        name: 'Mira Sen',
        role: 'Archive Coordinator',
        department: 'Archive Operations',
        employeeId: 'ARC-014',
        initials: 'MS',
        description: 'Responsible for scheduling archive transfers and coordinating departmental handoff.',
        portrait: 'portraits/mira.webp',
        clearance: 'Level 03 — Archive Operations',
    },
    {
        id: 'dev',
        name: 'Dev Malik',
        role: 'Courier',
        department: 'Internal Logistics',
        employeeId: 'LOG-004',
        initials: 'DM',
        description: 'Handles internal document transfers between restricted archive locations.',
        portrait: 'portraits/dev.webp',
        clearance: 'Level 02 — Internal Logistics',
    },
    {
        id: 'tara',
        name: 'Tara Bose',
        role: 'Courier',
        department: 'Internal Logistics',
        employeeId: 'LOG-007',
        initials: 'TB',
        description: 'Authorized to transport archive records between departments.',
        portrait: 'portraits/tara.webp',
        clearance: 'Level 02 — Internal Logistics',
    },
    {
        id: 'leena',
        name: 'Leena Shah',
        role: 'Intake Clerk',
        department: 'Restoration Annex',
        employeeId: 'RST-012',
        initials: 'LS',
        description: 'Responsible for verifying and recording incoming archive materials.',
        portrait: 'portraits/leena.webp',
        clearance: 'Level 03 — Restoration Annex',
    },
];