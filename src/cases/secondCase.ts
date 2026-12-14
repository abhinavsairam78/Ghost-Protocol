export const secondCase = {
    title: 'Case 02 - The Unlogged Exit',
    briefing:
        'The East Vault recorded the archivist entering at 9:24 AM. Compare the exit log with the maintenance note to find the gap in the record.',
    exitLog: [
        '9:24 AM - Archivist entered through the east door.',
        '9:31 AM - East door opened. Exit record missing.',
        '9:37 AM - East door closed. Recording resumed.',
    ],
    maintenanceNote:
        'The east door sensor stayed online throughout maintenance. The exit recorder was paused from 9:31 AM to 9:37 AM.',
    intervals: ['9:24-9:31 AM', '9:31-9:37 AM', '9:37-9:42 AM'],
    answer: '9:31-9:37 AM',
    finding:
        'The east door opened while the exit recorder was paused. Someone could have left during that interval. The log cannot establish who.',

    pauseRequest: {
        ticket: 'EV-118',
        submittedBy: 'Ishan Rao, Facilities Technician',
        approvedBy: 'Leena Shah, Annex Intake Clerk',
        reason: 'Replace the exit recorder storage card.',
        scheduledWindow: '9:31-9:37 AM',
        finding: 'Ishan Rao submitted the request to pause the recorder. Leena Shah approved it. The ticket gives a maintenance reason, but it doesn\'t identify who used the door during the pause.',
    },

    equipmentRegister: {
        beforePause: '9:28 AM - Installed card: SC-4417.',
        afterPause: '9:39 AM - Installed card: SC-4417.',
        finding: 'The equipment register lists SC-4417 both before and after the pause. It shows no net change to the installed card. The register cannot establish what happened in between.',
    },

    maintenanceAssessment: {
        question: 'What can you conclude about the stated card replacement?',
        choices: [
            {
                id: 'confirmed',
                label: 'The ticket confirms that a new card was installed.',
                feedback: 'The ticket records the planned work. Compare it with the serial numbers in the equipment register.',

            },
            {
                id: 'unverified',
                label: 'The replacement is unverified. Both entries list SC-4417.',
                feedback: 'Supported. EV-118 lists a replacement as the reason for the pause, but SC-4417 was recorded before and after. The register cannot show what happened in between',

            },
            {
                id: 'deliberate',
                label: 'The matching serials prove the pause was staged.',
                feedback: 'The serials show no recorded change to the installed card. They do not establist why the recorder was paused.',
            },
        ],
    },

    corridorWitness: {
        name: 'Nila Rao',
        role: 'Courier',
        statement: 'At about 9:34 AM, I was waiting in the east corridor.I saw someone come out of the East Vaullt pushing an empty archive cart toward the service lift. Their back was to me the whole time.',
        finding: 'Nua reports seeing someone leave the East Vault towards the service lift at about 9:34 AM, within the recording gap, She could not identify the person.',
    },

    serviceLift: {
        question: 'WHich lift trip best matches Nilas account?',
        trips: [
            {
                id: 'trip-0929',
                label: '9:29 AM . East Corridor -> Loading Bay',
            },
            {
                id: 'trip-0935',
                label: '9:35 AM . East Corridor -> Lower Records Room',

            },
            {
                id: 'trip-0936',
                label: '9:36 AM . West Corridor -> Restoration Annex',
            },
        ],
        answer: 'trip-0935',
        finding: 'The 9:35 AM trip left the East Corridor shortly after Nila saw the cart. The Lower Records Room is the strongest lead. The lift log records no passengers.',
    },
    lowerRoomInventory: {
        question: 'which cart best matches Nilas description and the lift trip?.',
        entries: [
            {
                id: 'cart-ar06',
                label: '9:33 AM - AR-06 - Red handle - Annex supplies',
            },
            {
                id: 'cart-ar12',
                label: '9:36AM - AR-12 - Blue handle - Assigned to the East Vault archivist',

            },
            {
                id: 'cart-ar18',
                label: '9:48 AM . AR -18 . Black handle . Facilities equipment',

            },
        ],
        answer: 'cart-ar12',
        finding: 'AR-12 was logged in the lower Records Room at 9:36 AM. Its blue handle matches Nilas description, and it was assigned to the East Vault archivist. The inventory does not record who brought it in.',

    },
    report: {
        heading: 'Case 02 complete',
        route: 'Nila saw a blue-handled cart heading toward the service lift at about 9:34 AM. The 9:35 AM Lift trip and the 9:36 AM inventory entry for cart AR-12 point to the Lower Records Room.',
        maintenance: 'The maintenace ticket lists a card replacement as the reason for the pause. The same serial appears before and after, so the replacement remains unverified.',
        unresolved: 'AR-12 was assigned to the missing archivist, but the witness, lift log , and inventory do not identify who moved it.',

    },
};