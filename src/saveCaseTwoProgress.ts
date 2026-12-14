const SAVE_KEY = 'ghost-protocol:case-two:v1';

export function loadExitGapSaved(): boolean {
    try {
        return localStorage.getItem(SAVE_KEY) === 'saved';
    } catch {
        return false;
    }
}

export function saveExitGap(): boolean {
    try {
        localStorage.setItem(SAVE_KEY, 'saved');
        return true;
    } catch {
        return false;
    }
}

const PAUSE_REQUEST_KEY = 'ghost-protocol:case-two:pause-request:v1';

export function loadPauseRequestSaved(): boolean {
    try {
        return localStorage.getItem(PAUSE_REQUEST_KEY) === 'saved';
    } catch {
        return false;
    }
}

export function savePauseRequest(): boolean {
    try {
        localStorage.setItem(PAUSE_REQUEST_KEY, 'saved');
        return true;
    } catch {
        return false;
    }
}

const CARD_COMPARISON_KEY = 'ghost-protocol:case-two:card-comparision:v1';

export function loadCardComparisonSaved(): boolean {
    try {
        return localStorage.getItem(CARD_COMPARISON_KEY) == 'saved';
    } catch {
        return false;
    }
}

export function saveCardComparison(): boolean {
    try {
        localStorage.setItem(CARD_COMPARISON_KEY, 'saved');
        return true;
    } catch {
        return false;
    }


}

const WITNESS_KEY = 'ghost-protocol:case-two:corridor-witness:v1';
export function loadCorridorWitnessSaved(): boolean {
    try {
        return localStorage.getItem(WITNESS_KEY) === 'saved';
    } catch {
        return false;
    }
}

export function saveCorridorWitness(): boolean {
    try {
        localStorage.setItem(WITNESS_KEY, 'saved');
        return true;
    } catch {
        return false;
    }
}

const LIFT_MATCH_KEY = 'ghost-protocol:case-two:lift-match:v1';

export function loadLiftMatchSaved(): boolean {
    try {
        return localStorage.getItem(LIFT_MATCH_KEY) === 'saved';
    } catch {
        return false;
    }
}

export function saveLiftMatch(): boolean {
    try {
        localStorage.setItem(LIFT_MATCH_KEY, 'saved');
        return true;
    } catch {
        return false;
    }
}

const CART_MATCH_KEY = 'ghost-protocol:case-two:cart-match:v1';

export function loadCartMatchSaved(): boolean {
    try {
        return localStorage.getItem(CART_MATCH_KEY) === 'saved';
    } catch {
        return false;
    }
}

export function saveCartMatch(): boolean {
    try {
        localStorage.setItem(CART_MATCH_KEY, 'saved');
        return true;
    } catch {
        return false;
    }
}

const REPORT_KEY = 'ghost-protocol:case-two:report:v1';

export function loadCaseTwoReportSubmitted(): boolean {
    try {
        return localStorage.getItem(REPORT_KEY) === 'submitted';
    } catch {
        return false;
    }
}

export function saveCaseTwoReport(): boolean {
    try {
        localStorage.setItem(REPORT_KEY, 'submitted');
        return true;
    } catch {
        return false;
    }
}