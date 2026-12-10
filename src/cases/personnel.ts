export type PersonnelRecord = {
    id: string;
    name: string;
    role: string;
    department: string;
    employeeId: string;
    initials: string;
    description: string;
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
    },
    {
        id: 'dev',
        name: 'Dev Malik',
        role: 'Courier',
        department: 'Internal Logistics',
        employeeId: 'LOG-004',
        initials: 'DM',
        description: 'Handles internal document transfers between restricted archive locations.',
    },
    {
        id: 'tara',
        name: 'Tara Bose',
        role: 'Courier',
        department: 'Internal Logistics',
        employeeId: 'LOG-007',
        initials: 'TB',
        description: 'Authorized to transport archive records between departments.',
    },
    {
        id: 'leena',
        name: 'Leena Shah',
        role: 'Intake Clerk',
        department: 'Restoration Annex',
        employeeId: 'RST-012',
        initials: 'LS',
        description: 'Responsible for verifying and recording incoming archive materials.',
    },
];