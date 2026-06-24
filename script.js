/* SolarTech field app and validation logic - Eco-Green Theme */

// --- Global Application State ---
const state = {
    currentStep: 1,
    totalSteps: 7,
    capturingPhotoType: null, // 'roof' or 'board'
    simMode: 'manual', // 'manual' or 'digital'
    simActive: false,
    relevamientoData: {
        advisor: 'Jenni',
        clientKey: 'rossi',
        clientName: 'Familia Rossi - Residencial',
        address: 'Av. Colón 1250, Alberdi, Córdoba',
        orientation: 'NE',
        angle: 45,
        surface: 'chapa',
        shadowPct: 42,
        shadowStatus: 'Crítico (Invierno)',
        shadowRec: 'Se recomienda reubicar paneles hacia el sector oeste del tejado para mitigar la sombra del árbol.',
        boardState: 'bueno',
        boardChecks: {
            termica: true,
            disyuntor: true,
            tierra: true,
            riel: false
        },
        boardObs: 'Tablero en buen estado. Llaves térmicas disponibles.',
        gps: {
            lat: null,
            lng: null,
            acc: null,
            active: false
        },
        photos: {
            roof: null,
            board: null
        }
    }
};

// --- Mock SVGs for Camera Capture ---
const mockSVGs = {
    roof: `
        <svg width="400" height="300" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="400" height="300" fill="url(#skyGrad)"/>
            <path d="M-50 350 L200 150 L450 350 Z" fill="#475569"/>
            <path d="M-50 350 L200 150 L50 350 Z" fill="#334155"/>
            <!-- Roof structure lines -->
            <line x1="200" y1="150" x2="250" y2="350" stroke="#1e293b" stroke-width="2"/>
            <line x1="200" y1="150" x2="150" y2="350" stroke="#1e293b" stroke-width="2"/>
            <line x1="200" y1="150" x2="350" y2="350" stroke="#1e293b" stroke-width="2"/>
            <!-- Solar Panel Rails & Panels -->
            <g transform="translate(180, 190) rotate(10) scale(0.8)">
                <rect x="0" y="0" width="120" height="80" rx="4" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>
                <line x1="30" y1="0" x2="30" y2="80" stroke="#334155" stroke-width="1"/>
                <line x1="60" y1="0" x2="60" y2="80" stroke="#334155" stroke-width="1"/>
                <line x1="90" y1="0" x2="90" y2="80" stroke="#334155" stroke-width="1"/>
                <line x1="0" y1="40" x2="120" y2="40" stroke="#334155" stroke-width="1"/>
                <!-- Sun reflection -->
                <path d="M10 10 L80 70 L90 50 Z" fill="rgba(255,255,255,0.15)"/>
            </g>
            <circle cx="330" cy="60" r="25" fill="#f59e0b" filter="drop-shadow(0 0 10px rgba(245,158,11,0.6))"/>
            <defs>
                <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="300">
                    <stop offset="0%" stop-color="#38bdf8"/>
                    <stop offset="60%" stop-color="#bae6fd"/>
                    <stop offset="100%" stop-color="#e0f2fe"/>
                </linearGradient>
            </defs>
        </svg>
    `,
    board: `
        <svg width="400" height="300" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="400" height="300" fill="#334155"/>
            <rect x="20" y="20" width="360" height="260" rx="8" fill="#1e293b" stroke="#475569" stroke-width="4"/>
            <!-- DIN Rails -->
            <rect x="40" y="60" width="320" height="20" rx="2" fill="#64748b"/>
            <rect x="40" y="160" width="320" height="20" rx="2" fill="#64748b"/>
            <!-- Circuit Breakers Row 1 -->
            <g transform="translate(60, 45)">
                <rect x="0" y="0" width="40" height="50" rx="3" fill="#cbd5e1" stroke="#94a3b8"/>
                <rect x="10" y="5" width="20" height="20" fill="#ef4444"/> <!-- Switch OFF -->
                <rect x="10" y="20" width="20" height="15" fill="#334155"/>
            </g>
            <g transform="translate(105, 45)">
                <rect x="0" y="0" width="50" height="50" rx="3" fill="#cbd5e1" stroke="#94a3b8"/>
                <rect x="15" y="15" width="20" height="20" fill="#10b981"/> <!-- Switch ON -->
                <rect x="15" y="5" width="20" height="15" fill="#334155"/>
                <circle cx="40" cy="10" r="3" fill="#ef4444"/> <!-- Indicator light -->
            </g>
            <g transform="translate(160, 45)">
                <rect x="0" y="0" width="30" height="50" rx="3" fill="#e2e8f0" stroke="#cbd5e1"/>
                <rect x="8" y="8" width="14" height="18" fill="#10b981"/>
                <rect x="8" y="26" width="14" height="15" fill="#334155"/>
            </g>
            <!-- Wires -->
            <path d="M 80 95 C 80 130, 130 130, 130 160" stroke="#3b82f6" stroke-width="4" fill="none"/>
            <path d="M 185 95 C 185 140, 240 120, 240 160" stroke="#ef4444" stroke-width="4" fill="none"/>
            <path d="M 280 20 C 280 100, 320 120, 320 280" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6,3" fill="none"/> <!-- Earth wire -->
            
            <!-- Warning Sticker -->
            <g transform="translate(280, 200)">
                <polygon points="20,0 0,35 40,35" fill="#f59e0b" stroke="#d97706" stroke-width="1.5"/>
                <text x="17" y="28" fill="#000" font-weight="900" font-size="24">!</text>
            </g>
        </svg>
    `
};

// --- DOM Elements ---
const dom = {
    liveTime: document.getElementById('live-time'),
    prevBtn: document.getElementById('btn-prev'),
    nextBtn: document.getElementById('btn-next'),
    pageDots: document.querySelectorAll('.page-dots .dot'),
    
    // Step 1
    advisorInput: document.getElementById('advisor-name'),
    clientSelect: document.getElementById('client-select'),
    customClientGroup: document.getElementById('custom-client-group'),
    customClientName: document.getElementById('custom-client-name'),
    clientAddress: document.getElementById('client-address'),
    errAdvisor: document.getElementById('err-advisor'),
    errCustomClient: document.getElementById('err-custom-client'),
    errAddress: document.getElementById('err-address'),
    valNoticeStep1: document.getElementById('val-notice-step1'),
    
    // Step 2
    compassDisc: document.getElementById('compass-disc'),
    orientationSelect: document.getElementById('orientation-select'),
    angleBubble: document.getElementById('angle-bubble'),
    orientationAdvice: document.getElementById('orientation-advice'),
    
    // Step 3
    surfaceCards: document.querySelectorAll('.surface-card'),
    selectedSurfaceInput: document.getElementById('selected-surface'),
    
    // Step 4
    seasonSlider: document.getElementById('season-slider'),
    sunElement: document.getElementById('sun-element'),
    shadowPolygon: document.getElementById('shadow-polygon'),
    shadowInfoBox: document.getElementById('shadow-info-box'),
    shadowPct: document.getElementById('shadow-pct'),
    shadowStatus: document.getElementById('shadow-status'),
    shadowRec: document.getElementById('shadow-recommendation'),
    tick0: document.getElementById('tick-0'),
    tick1: document.getElementById('tick-1'),
    tick2: document.getElementById('tick-2'),
    
    // Step 5
    stateBtns: document.querySelectorAll('.state-btn'),
    boardStateInput: document.getElementById('board-state'),
    chkTermica: document.getElementById('chk-termica'),
    chkDisyuntor: document.getElementById('chk-disyuntor'),
    chkTierra: document.getElementById('chk-tierra'),
    chkRiel: document.getElementById('chk-riel'),
    boardObservations: document.getElementById('board-observations'),
    errBoardObs: document.getElementById('err-board-obs'),
    valNoticeStep5: document.getElementById('val-notice-step5'),
    
    // Step 6
    gpsBtn: document.getElementById('btn-gps'),
    gpsLat: document.getElementById('gps-lat'),
    gpsLng: document.getElementById('gps-lng'),
    gpsAcc: document.getElementById('gps-acc'),
    miniMapBox: document.getElementById('mini-map-box'),
    btnCaptureRoof: document.getElementById('btn-capture-roof'),
    btnCaptureBoard: document.getElementById('btn-capture-board'),
    photoBoxRoof: document.getElementById('photo-box-roof'),
    photoBoxBoard: document.getElementById('photo-box-board'),
    valNoticeStep6: document.getElementById('val-notice-step6'),
    
    // Step 7
    btnSyncSubmit: document.getElementById('btn-sync-submit'),
    syncOverlay: document.getElementById('sync-overlay'),
    syncCircle: document.getElementById('sync-circle'),
    syncPctText: document.getElementById('sync-pct'),
    syncStatusMsg: document.getElementById('sync-status-msg'),
    syncSubMsg: document.getElementById('sync-sub-msg'),
    successTick: document.getElementById('success-tick'),
    btnSyncDone: document.getElementById('btn-sync-done'),
    syncSuccessCard: document.getElementById('sync-success-card'),
    savedId: document.getElementById('saved-id'),
    
    // Review Fields
    revAdvisor: document.getElementById('rev-advisor'),
    revClient: document.getElementById('rev-client'),
    revAddress: document.getElementById('rev-address'),
    revOrientation: document.getElementById('rev-orientation'),
    revSurface: document.getElementById('rev-surface'),
    revShadows: document.getElementById('rev-shadows'),
    revBoard: document.getElementById('rev-board'),
    revGps: document.getElementById('rev-gps'),
    revPhotos: document.getElementById('rev-photos'),
    
    // Modals
    cameraModal: document.getElementById('camera-modal'),
    cameraMockSvg: document.getElementById('camera-mock-svg'),
    btnCameraShutter: document.getElementById('btn-camera-shutter'),
    btnCameraCancel: document.getElementById('btn-camera-cancel'),
    cameraFlash: document.getElementById('camera-flash'),
    camLastPhoto: document.getElementById('cam-last-photo'),
    camHdrGps: document.getElementById('cam-hdr-gps'),
    
    // EPEC Simulator Tab
    tabButtons: document.querySelectorAll('.tab-btn'),
    tabContents: document.querySelectorAll('.tab-content'),
    btnAutofillEpec: document.getElementById('btn-autofill-epec'),
    btnPortalSubmit: document.getElementById('btn-portal-submit'),
    btnPortalClose: document.getElementById('btn-portal-close'),
    portalValBox: document.getElementById('portal-val-box'),
    portalSuccessOverlay: document.getElementById('portal-success-overlay'),
    badgeRossiStatus: document.getElementById('badge-rossi-status'),
    portalStatusTxt: document.getElementById('portal-status-txt'),
    
    // EPEC Portal Input Fields
    epClientName: document.getElementById('ep-client-name'),
    epClientCuit: document.getElementById('ep-client-cuit'),
    epAddress: document.getElementById('ep-address'),
    epClientNum: document.getElementById('ep-client-num'),
    epMeterNum: document.getElementById('ep-meter-num'),
    epOrientation: document.getElementById('ep-orientation'),
    epSurface: document.getElementById('ep-surface'),
    epPower: document.getElementById('ep-power'),
    epModel: document.getElementById('ep-model'),
    epGps: document.getElementById('ep-gps'),
    
    // EPEC KPIs
    kpiEpecReject: document.getElementById('kpi-epec-reject'),
    kpiEpecTime: document.getElementById('kpi-epec-time'),
    
    // Simulación Tab Elements
    btnSimManual: document.getElementById('btn-sim-manual'),
    btnSimDigital: document.getElementById('btn-sim-digital'),
    btnStartSim: document.getElementById('btn-start-simulation'),
    btnResetSim: document.getElementById('btn-reset-simulation'),
    
    pipeAdvEngLine: document.querySelector('#pipe-adv-eng .flow-pipe-line'),
    pipeEngAdminLine: document.querySelector('#pipe-eng-admin .flow-pipe-line'),
    
    cellEngClient: document.getElementById('cell-eng-client'),
    cellEngAddr: document.getElementById('cell-eng-addr'),
    cellEngGps: document.getElementById('cell-eng-gps'),
    cellEngPower: document.getElementById('cell-eng-power'),
    cellEngInverter: document.getElementById('cell-eng-inverter'),
    
    rowEngClient: document.getElementById('row-eng-client'),
    rowEngAddr: document.getElementById('row-eng-addr'),
    rowEngGps: document.getElementById('row-eng-gps'),
    rowEngPower: document.getElementById('row-eng-power'),
    rowEngInverter: document.getElementById('row-eng-inverter'),
    
    simEpClient: document.getElementById('sim-ep-client'),
    simEpAddr: document.getElementById('sim-ep-addr'),
    simEpGps: document.getElementById('sim-ep-gps'),
    simEpPower: document.getElementById('sim-ep-power'),
    simEpInverter: document.getElementById('sim-ep-inverter'),
    
    simStatusBox: document.getElementById('sim-status-box'),
    simStatusText: document.getElementById('sim-status-text'),
    
    // M.2 Audit Tab Elements
    btnSubmitM2Audit: document.getElementById('btn-submit-m2-audit'),
    btnSimulateM2Defect: document.getElementById('btn-simulate-m2-defect'),
    m2MaterialType: document.getElementById('m2-material-type'),
    m2SerialNum: document.getElementById('m2-serial-num'),
    m2Supplier: document.getElementById('m2-supplier'),
    chkM2Integrity: document.getElementById('chk-m2-integrity'),
    chkM2Frame: document.getElementById('chk-m2-frame'),
    chkM2Diodes: document.getElementById('chk-m2-diodes'),
    chkM2Pins: document.getElementById('chk-m2-pins'),
    m2RejectDestination: document.getElementById('m2-reject-destination'),
    m2RejectActionBox: document.getElementById('m2-reject-action-box'),
    m2RejectInfoText: document.getElementById('m2-reject-info-text'),
    m2LossVal: document.getElementById('m2-loss-val'),
    m2AuditVal: document.getElementById('m2-audit-val'),
    m2DisposalVal: document.getElementById('m2-disposal-val'),
    m2AuditLogTable: document.getElementById('m2-audit-log-table'),
    m2KpiLossCard: document.getElementById('m2-kpi-loss'),
    m2KpiAuditCard: document.getElementById('m2-kpi-audited'),
    m2KpiDisposalCard: document.getElementById('m2-kpi-disposal')
};

// --- Initialization ---
function init() {
    updateClock();
    setInterval(updateClock, 1000);
    
    // Navigation Listeners
    dom.prevBtn.addEventListener('click', navigateBack);
    dom.nextBtn.addEventListener('click', navigateNext);
    
    // Real-time Validation Listeners
    dom.advisorInput.addEventListener('input', validateCurrentStep);
    dom.clientSelect.addEventListener('change', handleClientSelectChange);
    dom.customClientName.addEventListener('input', validateCurrentStep);
    dom.clientAddress.addEventListener('input', validateCurrentStep);
    dom.boardObservations.addEventListener('input', validateCurrentStep);
    
    // Step 2: Compass interactive drag
    initCompassDrag();
    dom.orientationSelect.addEventListener('change', handleOrientationSelectChange);
    
    // Step 3: Surface selection
    initSurfaceSelector();
    
    // Step 4: Shadow Slider
    dom.seasonSlider.addEventListener('input', updateShadowSimulation);
    
    // Step 5: Electrical board state buttons
    initBoardStateButtons();
    
    // Step 6: GPS and Camera triggers
    dom.gpsBtn.addEventListener('click', simulateGPS);
    dom.btnCaptureRoof.addEventListener('click', () => openCamera('roof'));
    dom.btnCaptureBoard.addEventListener('click', () => openCamera('board'));
    
    // Camera action listeners
    dom.btnCameraCancel.addEventListener('click', closeCamera);
    dom.btnCameraShutter.addEventListener('click', triggerCameraShutter);
    
    // Step 7: Sincronización
    dom.btnSyncSubmit.addEventListener('click', triggerDataSync);
    dom.btnSyncDone.addEventListener('click', resetForm);
    
    // Tab Navigation Listeners
    dom.tabButtons.forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    // EPEC Action Listeners
    if (dom.btnAutofillEpec) {
        dom.btnAutofillEpec.addEventListener('click', startEPECAutofill);
    }
    if (dom.btnPortalSubmit) {
        dom.btnPortalSubmit.addEventListener('click', submitEPECForm);
    }
    if (dom.btnPortalClose) {
        dom.btnPortalClose.addEventListener('click', closeEPECSuccessOverlay);
    }

    // Simulación Event Listeners
    if (dom.btnSimManual) {
        dom.btnSimManual.addEventListener('click', () => setSimulationMode('manual'));
    }
    if (dom.btnSimDigital) {
        dom.btnSimDigital.addEventListener('click', () => setSimulationMode('digital'));
    }
    if (dom.btnStartSim) {
        dom.btnStartSim.addEventListener('click', runFlowSimulation);
    }
    if (dom.btnResetSim) {
        dom.btnResetSim.addEventListener('click', resetSimFlow);
    }

    // M.2 Warehouse Picking Audit Listeners
    if (dom.btnSubmitM2Audit) {
        dom.btnSubmitM2Audit.addEventListener('click', handleM2AuditSubmit);
    }
    if (dom.btnSimulateM2Defect) {
        dom.btnSimulateM2Defect.addEventListener('click', handleM2SimulateDefect);
    }
    if (dom.m2RejectDestination) {
        dom.m2RejectDestination.addEventListener('change', updateM2RejectInfoText);
    }

    // Initial Validation
    syncFormInputsToState();
    validateCurrentStep();
}

// Keep clock updated
function updateClock() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    dom.liveTime.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

// --- Form State Sync ---
function syncFormInputsToState() {
    state.relevamientoData.advisor = dom.advisorInput.value;
    
    const clientKey = dom.clientSelect.value;
    state.relevamientoData.clientKey = clientKey;
    if (clientKey === 'custom') {
        state.relevamientoData.clientName = dom.customClientName.value || '';
    } else {
        state.relevamientoData.clientName = dom.clientSelect.options[dom.clientSelect.selectedIndex].text;
    }
    state.relevamientoData.address = dom.clientAddress.value;
    state.relevamientoData.orientation = dom.orientationSelect.value;
    state.relevamientoData.angle = parseInt(dom.orientationSelect.options[dom.orientationSelect.selectedIndex].getAttribute('data-angle'));
    state.relevamientoData.surface = dom.selectedSurfaceInput.value;
    
    updateShadowSimulation();
    
    state.relevamientoData.boardState = dom.boardStateInput.value;
    state.relevamientoData.boardChecks = {
        termica: dom.chkTermica.checked,
        disyuntor: dom.chkDisyuntor.checked,
        tierra: dom.chkTierra.checked,
        riel: dom.chkRiel.checked
    };
    state.relevamientoData.boardObs = dom.boardObservations.value;
}

// --- Step-by-Step Validation Logic (The Lock Mechanism) ---
function validateCurrentStep() {
    syncFormInputsToState();
    let isValid = false;
    
    switch (state.currentStep) {
        case 1:
            isValid = validateStep1();
            break;
        case 2:
            isValid = true; // Always valid since NE defaults
            break;
        case 3:
            isValid = true; // Always valid since Chapa defaults
            break;
        case 4:
            isValid = true; // Slider starts valid
            break;
        case 5:
            isValid = validateStep5();
            break;
        case 6:
            isValid = validateStep6();
            break;
        case 7:
            isValid = validateStep1() && validateStep5() && validateStep6();
            break;
    }
    
    // Toggle Next button disabled state
    if (state.currentStep < state.totalSteps) {
        dom.nextBtn.disabled = !isValid;
    }
    
    return isValid;
}

function validateStep1() {
    const data = state.relevamientoData;
    let isAdvisorValid = data.advisor.trim().length > 0;
    let isClientValid = data.clientKey !== 'custom' || data.clientName.trim().length > 0;
    let isAddressValid = data.address.trim().length >= 8;
    
    // Field errors visual response
    if (isAdvisorValid || dom.advisorInput.value === '') {
        dom.errAdvisor.classList.add('hidden');
        dom.advisorInput.classList.remove('invalid');
    } else {
        dom.errAdvisor.classList.remove('hidden');
        dom.advisorInput.classList.add('invalid');
    }
    
    if (data.clientKey !== 'custom' || isClientValid || dom.customClientName.value === '') {
        dom.errCustomClient.classList.add('hidden');
        dom.customClientName.classList.remove('invalid');
    } else {
        dom.errCustomClient.classList.remove('hidden');
        dom.customClientName.classList.add('invalid');
    }
    
    if (isAddressValid || dom.clientAddress.value === '') {
        dom.errAddress.classList.add('hidden');
        dom.clientAddress.classList.remove('invalid');
    } else {
        dom.errAddress.classList.remove('hidden');
        dom.clientAddress.classList.add('invalid');
    }
    
    const allValid = isAdvisorValid && isClientValid && isAddressValid;
    
    if (allValid) {
        dom.valNoticeStep1.classList.add('hidden');
    } else {
        dom.valNoticeStep1.classList.remove('hidden');
    }
    
    return allValid;
}

function validateStep5() {
    const data = state.relevamientoData;
    let isObsValid = data.boardObs.trim().length >= 10;
    
    if (isObsValid || dom.boardObservations.value === '') {
        dom.errBoardObs.classList.add('hidden');
        dom.boardObservations.classList.remove('invalid');
    } else {
        dom.errBoardObs.classList.remove('hidden');
        dom.boardObservations.classList.add('invalid');
    }
    
    if (isObsValid) {
        dom.valNoticeStep5.classList.add('hidden');
    } else {
        dom.valNoticeStep5.classList.remove('hidden');
    }
    
    return isObsValid;
}

function validateStep6() {
    const data = state.relevamientoData;
    let gpsReady = data.gps.active;
    let roofPhotoReady = data.photos.roof !== null;
    let boardPhotoReady = data.photos.board !== null;
    
    const allValid = gpsReady && roofPhotoReady && boardPhotoReady;
    
    if (allValid) {
        dom.valNoticeStep6.classList.add('hidden');
    } else {
        dom.valNoticeStep6.classList.remove('hidden');
    }
    
    return allValid;
}

// --- Navigation Controller ---
function navigateBack() {
    if (state.currentStep > 1) {
        state.currentStep--;
        showStep(state.currentStep);
    }
}

function navigateNext() {
    if (validateCurrentStep()) {
        if (state.currentStep < state.totalSteps) {
            state.currentStep++;
            showStep(state.currentStep);
        }
    }
}

function showStep(stepNum) {
    document.querySelectorAll('.step-pane').forEach(pane => pane.classList.remove('active'));
    document.getElementById(`step${stepNum}`).classList.add('active');
    
    dom.pageDots.forEach((dot, idx) => {
        if (idx === (stepNum - 1)) {
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
        }
    });
    
    dom.prevBtn.disabled = (stepNum === 1);
    
    if (stepNum === 7) {
        populateReviewScreen();
        dom.nextBtn.style.visibility = 'hidden';
    } else {
        dom.nextBtn.style.visibility = 'visible';
        dom.nextBtn.textContent = 'Siguiente';
    }
    
    // Enforce lock verification on step entry
    validateCurrentStep();
}

// --- Step 1: Client Handlers ---
function handleClientSelectChange() {
    const select = dom.clientSelect;
    const selectedOption = select.options[select.selectedIndex];
    
    if (select.value === 'custom') {
        dom.customClientGroup.classList.remove('hidden');
        dom.clientAddress.value = '';
    } else {
        dom.customClientGroup.classList.add('hidden');
        dom.clientAddress.value = selectedOption.getAttribute('data-address') || '';
    }
    validateCurrentStep();
}

// --- Step 2: Compass Logic ---
function initCompassDrag() {
    let isDragging = false;
    
    function handleStart(e) {
        isDragging = true;
        e.preventDefault();
    }
    
    function handleMove(e) {
        if (!isDragging) return;
        
        const rect = dom.compassDisc.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        let clientX, clientY;
        if (e.touches && e.touches.length > 0) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }
        
        const dx = clientX - centerX;
        const dy = clientY - centerY;
        let angleRad = Math.atan2(dy, dx);
        let angleDeg = angleRad * (180 / Math.PI) + 90;
        
        if (angleDeg < 0) angleDeg += 360;
        angleDeg = Math.round(angleDeg / 5) * 5;
        if (angleDeg >= 360) angleDeg -= 360;
        
        updateCompassNeedle(angleDeg);
    }
    
    function handleEnd() {
        isDragging = false;
    }
    
    dom.compassDisc.addEventListener('mousedown', handleStart);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);
    
    dom.compassDisc.addEventListener('touchstart', handleStart, { passive: false });
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('touchend', handleEnd);
}

function updateCompassNeedle(angle) {
    const needle = dom.compassDisc.querySelector('.compass-needle');
    needle.style.transform = `rotate(${angle}deg)`;
    dom.angleBubble.textContent = `${angle}°`;
    
    const options = [
        { val: 'N', a: 0 },
        { val: 'NE', a: 45 },
        { val: 'E', a: 90 },
        { val: 'SE', a: 135 },
        { val: 'S', a: 180 },
        { val: 'SO', a: 225 },
        { val: 'O', a: 270 },
        { val: 'NO', a: 315 }
    ];
    
    let closest = options[0];
    let minDiff = 360;
    
    options.forEach(opt => {
        let diff = Math.abs(angle - opt.a);
        if (diff > 180) diff = 360 - diff;
        if (diff < minDiff) {
            minDiff = diff;
            closest = opt;
        }
    });
    
    dom.orientationSelect.value = closest.val;
    updateOrientationAdvice(closest.val);
    
    state.relevamientoData.orientation = closest.val;
    state.relevamientoData.angle = angle;
}

function handleOrientationSelectChange() {
    const select = dom.orientationSelect;
    const selectedOption = select.options[select.selectedIndex];
    const angle = parseInt(selectedOption.getAttribute('data-angle'));
    
    const needle = dom.compassDisc.querySelector('.compass-needle');
    needle.style.transform = `rotate(${angle}deg)`;
    dom.angleBubble.textContent = `${angle}°`;
    
    updateOrientationAdvice(select.value);
    
    state.relevamientoData.orientation = select.value;
    state.relevamientoData.angle = angle;
}

function updateOrientationAdvice(direction) {
    let adviceHtml = '';
    
    switch (direction) {
        case 'N':
            adviceHtml = `<span class="info-icon">💡</span>
                          <p>La orientación <strong>Norte (N)</strong> es la <strong>ideal</strong> para el Hemisferio Sur. Máxima radiación solar anual disponible. Pérdida: <strong>0%</strong>.</p>`;
            break;
        case 'NE':
            adviceHtml = `<span class="info-icon">💡</span>
                          <p>La orientación <strong>Noreste (NE)</strong> tiene excelente rendimiento. Pico de generación solar en horas de la mañana. Pérdida estimada por azimut: <strong>3% - 5%</strong>.</p>`;
            break;
        case 'NO':
            adviceHtml = `<span class="info-icon">💡</span>
                          <p>La orientación <strong>Noroeste (NO)</strong> tiene excelente rendimiento. Pico de generación solar en horas de la tarde. Pérdida estimada por azimut: <strong>3% - 5%</strong>.</p>`;
            break;
        case 'E':
            adviceHtml = `<span class="info-icon">💡</span>
                          <p>La orientación <strong>Este (E)</strong> produce energía principalmente por la mañana. Pérdida estimada respecto al Norte: <strong>15% - 20%</strong>.</p>`;
            break;
        case 'O':
            adviceHtml = `<span class="info-icon">💡</span>
                          <p>La orientación <strong>Oeste (O)</strong> produce energía principalmente por la tarde. Útil si el consumo del cliente es vespertino. Pérdida: <strong>15% - 20%</strong>.</p>`;
            break;
        case 'SE':
        case 'SO':
            adviceHtml = `<span class="info-icon">⚠️</span>
                          <p>La orientación <strong>Sur-Este/Oeste</strong> presenta pérdidas significativas de radiación solar (<strong>25% - 35%</strong>). Evaluar colocación de estructuras con inclinación correctora.</p>`;
            break;
        case 'S':
            adviceHtml = `<span class="info-icon">❌</span>
                          <p>La orientación <strong>Sur (S)</strong> es desfavorable en el Hemisferio Sur. Pérdida de radiación superior al <strong>45%</strong>. Se requiere estructura de contrapendiente.</p>`;
            break;
    }
    
    dom.orientationAdvice.innerHTML = adviceHtml;
    
    if (direction === 'S') {
        dom.orientationAdvice.style.background = 'rgba(239, 68, 68, 0.08)';
        dom.orientationAdvice.style.borderColor = 'rgba(239, 68, 68, 0.15)';
    } else if (direction === 'SE' || direction === 'SO') {
        dom.orientationAdvice.style.background = 'rgba(234, 179, 8, 0.08)';
        dom.orientationAdvice.style.borderColor = 'rgba(234, 179, 8, 0.15)';
    } else {
        dom.orientationAdvice.style.background = 'rgba(59, 130, 246, 0.08)';
        dom.orientationAdvice.style.borderColor = 'rgba(59, 130, 246, 0.15)';
    }
}

// --- Step 3: Surface Selector ---
function initSurfaceSelector() {
    dom.surfaceCards.forEach(card => {
        card.addEventListener('click', () => {
            dom.surfaceCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            const val = card.getAttribute('data-value');
            dom.selectedSurfaceInput.value = val;
            state.relevamientoData.surface = val;
        });
    });
}

// --- Step 4: Shadow Simulation ---
function updateShadowSimulation() {
    const val = parseInt(dom.seasonSlider.value);
    dom.tick0.classList.remove('active');
    dom.tick1.classList.remove('active');
    dom.tick2.classList.remove('active');
    
    let cx, cy, points, pct, statusText, statusClass, recText, alertClass;
    
    if (val === 0) { // Winter 21 Jun
        dom.tick0.classList.add('active');
        cx = 65;
        cy = 50;
        points = "159,100 105,100 75,70 80,72";
        pct = "42%";
        statusText = "Crítico (Invierno)";
        alertClass = "shadow-danger";
        statusClass = "text-red";
        recText = "Se recomienda reubicar paneles hacia el sector oeste del tejado para mitigar la sombra del árbol.";
    } else if (val === 1) { // Equinox
        dom.tick1.classList.add('active');
        cx = 100;
        cy = 25;
        points = "159,100 120,100 95,85 96,86";
        pct = "15%";
        statusText = "Aceptable (Equinoccio)";
        alertClass = "shadow-warning";
        statusClass = "text-amber";
        recText = "La obstrucción es menor, pero el diseño debe considerar pérdidas leves en las primeras horas de la mañana.";
    } else { // Summer 21 Dic
        dom.tick2.classList.add('active');
        cx = 135;
        cy = 45;
        points = "159,100 148,100 120,95 120,95";
        pct = "4%";
        statusText = "Óptimo (Verano)";
        alertClass = "shadow-success";
        statusClass = "text-green";
        recText = "Sin obstrucción significativa durante las horas de mayor radiación solar diaria.";
    }
    
    dom.sunElement.setAttribute('cx', cx);
    dom.sunElement.setAttribute('cy', cy);
    dom.shadowPolygon.setAttribute('points', points);
    
    dom.shadowPct.textContent = pct;
    dom.shadowStatus.textContent = statusText;
    dom.shadowStatus.className = `metric-val ${statusClass}`;
    dom.shadowRec.textContent = recText;
    dom.shadowInfoBox.className = `shadow-output-card ${alertClass}`;
    
    state.relevamientoData.shadowPct = parseInt(pct);
    state.relevamientoData.shadowStatus = statusText;
    state.relevamientoData.shadowRec = recText;
}

// --- Step 5: Electrical Board Buttons ---
function initBoardStateButtons() {
    dom.stateBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            dom.stateBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const stateVal = btn.getAttribute('data-state');
            dom.boardStateInput.value = stateVal;
            state.relevamientoData.boardState = stateVal;
            validateCurrentStep();
        });
    });
}

// --- Step 6: GPS & Camera Simulation ---
function simulateGPS() {
    dom.gpsBtn.textContent = 'Buscando...';
    dom.gpsBtn.disabled = true;
    
    setTimeout(() => {
        const lat = (-31.41703 - (Math.random() * 0.005)).toFixed(5);
        const lng = (-64.18356 - (Math.random() * 0.005)).toFixed(5);
        const accuracy = (1.5 + (Math.random() * 1.5)).toFixed(1);
        
        dom.gpsLat.textContent = `${lat}°`;
        dom.gpsLat.className = 'active-text';
        dom.gpsLng.textContent = `${lng}°`;
        dom.gpsLng.className = 'active-text';
        dom.gpsAcc.textContent = `${accuracy} m`;
        
        dom.miniMapBox.innerHTML = `
            <svg class="map-img" viewBox="0 0 100 100" style="background:#0a1a10; width:100%; height:100%">
                <line x1="0" y1="30" x2="100" y2="30" stroke="rgba(255,255,255,0.06)" stroke-width="1.5"/>
                <line x1="0" y1="70" x2="100" y2="70" stroke="rgba(255,255,255,0.06)" stroke-width="1.5"/>
                <line x1="40" y1="0" x2="40" y2="100" stroke="rgba(255,255,255,0.06)" stroke-width="1.5"/>
                <!-- Green roof representing client site -->
                <rect x="42" y="32" width="25" height="25" fill="#84cc16" opacity="0.6" rx="2"/>
                <circle cx="54" cy="44" r="4" fill="#3b82f6"/>
                <circle cx="54" cy="44" r="12" fill="none" stroke="#3b82f6" stroke-width="1.5" opacity="0.6">
                    <animate attributeName="r" values="3;12;3" dur="2s" repeatCount="indefinite" />
                </circle>
            </svg>
        `;
        
        state.relevamientoData.gps = {
            lat: lat,
            lng: lng,
            acc: accuracy,
            active: true
        };
        
        dom.gpsBtn.textContent = 'Actualizar';
        dom.gpsBtn.disabled = false;
        
        // Refresh lock validation
        validateCurrentStep();
    }, 1000);
}

function openCamera(type) {
    state.capturingPhotoType = type;
    dom.cameraMockSvg.innerHTML = mockSVGs[type];
    
    if (state.relevamientoData.gps.active) {
        dom.camHdrGps.textContent = `📡 GPS ACTIVO (${state.relevamientoData.gps.lat}, ${state.relevamientoData.gps.lng})`;
    } else {
        dom.camHdrGps.textContent = `📡 GPS INACTIVO`;
    }
    
    dom.cameraModal.classList.remove('hidden');
}

function closeCamera() {
    dom.cameraModal.classList.add('hidden');
    state.capturingPhotoType = null;
}

function triggerCameraShutter() {
    const flash = dom.cameraFlash;
    flash.classList.add('active');
    
    // Shutter Sound simulation
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {}
    
    setTimeout(() => {
        flash.classList.remove('active');
        const type = state.capturingPhotoType;
        
        const svgContent = mockSVGs[type];
        const dataUri = 'data:image/svg+xml;utf8,' + encodeURIComponent(svgContent.trim());
        
        state.relevamientoData.photos[type] = dataUri;
        
        const box = type === 'roof' ? dom.photoBoxRoof : dom.photoBoxBoard;
        box.classList.add('captured');
        box.setAttribute('data-captured', 'true');
        
        let img = box.querySelector('.captured-image-preview');
        if (!img) {
            img = document.createElement('img');
            img.className = 'captured-image-preview';
            box.appendChild(img);
        }
        img.src = dataUri;
        
        const btn = box.querySelector('.btn-capture');
        btn.textContent = 'Rehacer';
        
        // Show in camera dummy thumbnail
        dom.camLastPhoto.style.backgroundImage = `url('${dataUri}')`;
        
        closeCamera();
        
        // Refresh lock validation
        validateCurrentStep();
    }, 350);
}

// --- Step 7: Sincronización ---
function populateReviewScreen() {
    const data = state.relevamientoData;
    
    dom.revAdvisor.textContent = data.advisor;
    dom.revClient.textContent = data.clientName;
    dom.revAddress.textContent = data.address;
    dom.revAddress.title = data.address;
    dom.revOrientation.textContent = `${data.orientation} (${data.angle}°)`;
    
    let surfaceText = '';
    if (data.surface === 'chapa') surfaceText = 'Chapa Metálica';
    else if (data.surface === 'teja') surfaceText = 'Teja';
    else if (data.surface === 'losa') surfaceText = 'Losa de Hormigón';
    else surfaceText = 'Membrana / Otro';
    dom.revSurface.textContent = surfaceText;
    
    dom.revShadows.textContent = `${data.shadowStatus} (${data.shadowPct})`;
    dom.revBoard.textContent = data.boardState.toUpperCase();
    
    if (data.gps.active) {
        dom.revGps.textContent = `${data.gps.lat}, ${data.gps.lng}`;
        dom.revGps.style.color = 'var(--text-main)';
    } else {
        dom.revGps.textContent = 'Pendiente de obtener';
        dom.revGps.style.color = 'var(--color-danger)';
    }
    
    let photosCount = 0;
    if (data.photos.roof) photosCount++;
    if (data.photos.board) photosCount++;
    dom.revPhotos.textContent = `${photosCount} de 2 cargadas`;
    if (photosCount === 2) {
        dom.revPhotos.style.color = 'var(--text-main)';
    } else {
        dom.revPhotos.style.color = 'var(--color-danger)';
    }
    
    // Enable/disable sync submit
    const ready = validateCurrentStep();
    dom.btnSyncSubmit.disabled = !ready;
}

function triggerDataSync() {
    dom.syncOverlay.classList.remove('hidden');
    dom.btnSyncSubmit.disabled = true;
    
    const circle = dom.syncCircle;
    const pctText = dom.syncPctText;
    const statusMsg = dom.syncStatusMsg;
    const subMsg = dom.syncSubMsg;
    
    let progress = 0;
    const duration = 2800;
    const intervalTime = 40; 
    const steps = duration / intervalTime;
    const increment = 100 / steps;
    
    circle.style.strokeDashoffset = '213.6';
    
    const interval = setInterval(() => {
        progress += increment;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            finishSyncProcess();
        }
        
        pctText.textContent = `${Math.round(progress)}%`;
        const offset = 213.6 - (213.6 * progress / 100);
        circle.style.strokeDashoffset = offset;
        
        if (progress < 25) {
            statusMsg.textContent = 'Validando campos críticos...';
            subMsg.textContent = 'Verificando obligatoriedad impuesta por Ingeniería.';
        } else if (progress < 50) {
            statusMsg.textContent = 'Sincronizando GPS...';
            subMsg.textContent = 'Vinculando coordenadas satelitales.';
        } else if (progress < 80) {
            statusMsg.textContent = 'Subiendo fotos comprimidas...';
            subMsg.textContent = 'Almacenando evidencias del sitio en la nube.';
        } else {
            statusMsg.textContent = 'Completando auditoría digital...';
            subMsg.textContent = 'Verificando firmas y cerrando checklist.';
        }
    }, intervalTime);
}

function animateValue(id, start, end, duration, suffix = "%") {
    const obj = document.getElementById(id);
    if (!obj) return;
    const range = end - start;
    let current = start;
    const increment = end > start ? 1 : -1;
    // Bounded step time to prevent fast loops crashing or delaying too much
    const stepTime = Math.max(Math.abs(Math.floor(duration / (range === 0 ? 1 : range))), 10);
    
    if (range === 0) {
        obj.textContent = end + suffix;
        return;
    }
    
    const timer = setInterval(() => {
        current += increment;
        obj.textContent = current + suffix;
        if (current == end) {
            clearInterval(timer);
        }
    }, stepTime);
}

function finishSyncProcess() {
    dom.syncCircle.parentElement.classList.add('hidden');
    dom.syncPctText.classList.add('hidden');
    dom.successTick.classList.remove('hidden');
    
    dom.syncStatusMsg.textContent = 'Relevamiento Completado';
    dom.syncSubMsg.textContent = 'Todos los datos críticos fueron verificados y sincronizados.';
    
    const randId = Math.floor(Math.random() * 8900) + 1100;
    dom.savedId.textContent = `ST-${randId}`;
    
    dom.syncSuccessCard.classList.remove('hidden');
    dom.btnSyncDone.classList.remove('hidden');

    // Animate Rework Rate: 18% -> 5%
    animateValue('ind-rework-val', 18, 5, 1000);
    const reworkFill = document.getElementById('ind-rework-fill');
    if (reworkFill) {
        reworkFill.style.width = '5%';
        reworkFill.className = 'card-bar-fill bg-green';
    }
    const reworkTrend = document.getElementById('ind-rework-trend');
    if (reworkTrend) {
        reworkTrend.textContent = 'Óptimo (Meta C.2)';
        reworkTrend.className = 'card-trend text-green';
    }

    // Animate Form Completion Rate: 65% -> 100%
    animateValue('ind-completion-val', 65, 100, 1000);
    const compFill = document.getElementById('ind-completion-fill');
    if (compFill) {
        compFill.style.width = '100%';
        compFill.className = 'card-bar-fill bg-green';
    }
    const compTrend = document.getElementById('ind-completion-trend');
    if (compTrend) {
        compTrend.textContent = '100% Completitud';
        compTrend.className = 'card-trend text-green';
    }
}

function resetForm() {
    dom.syncOverlay.classList.add('hidden');
    dom.syncCircle.parentElement.classList.remove('hidden');
    dom.syncPctText.classList.remove('hidden');
    dom.successTick.classList.add('hidden');
    dom.syncSuccessCard.classList.add('hidden');
    dom.btnSyncDone.classList.add('hidden');
    
    state.relevamientoData.gps = { lat: null, lng: null, acc: null, active: false };
    state.relevamientoData.photos = { roof: null, board: null };
    
    dom.gpsLat.textContent = 'Pendiente';
    dom.gpsLat.className = 'pending-text';
    dom.gpsLng.textContent = 'Pendiente';
    dom.gpsLng.className = 'pending-text';
    dom.gpsAcc.textContent = '--';
    dom.miniMapBox.innerHTML = `
        <div class="map-placeholder">
            <span class="map-icon">🗺️</span>
            <span class="map-lbl">Sin mapa</span>
        </div>
    `;
    
    [dom.photoBoxRoof, dom.photoBoxBoard].forEach(box => {
        box.classList.remove('captured');
        box.setAttribute('data-captured', 'false');
        const img = box.querySelector('.captured-image-preview');
        if (img) img.remove();
        
        const btn = box.querySelector('.btn-capture');
        btn.textContent = 'Tomar Foto';
    });
    
    // Reset Rework Rate Indicator to baseline
    const reworkVal = document.getElementById('ind-rework-val');
    if (reworkVal) reworkVal.textContent = '18%';
    const reworkFill = document.getElementById('ind-rework-fill');
    if (reworkFill) {
        reworkFill.style.width = '18%';
        reworkFill.className = 'card-bar-fill bg-red';
    }
    const reworkTrend = document.getElementById('ind-rework-trend');
    if (reworkTrend) {
        reworkTrend.textContent = 'Crítico (Estado Inicial)';
        reworkTrend.className = 'card-trend text-red';
    }

    // Reset Completion Rate Indicator to baseline
    const compVal = document.getElementById('ind-completion-val');
    if (compVal) compVal.textContent = '65%';
    const compFill = document.getElementById('ind-completion-fill');
    if (compFill) {
        compFill.style.width = '65%';
        compFill.className = 'card-bar-fill bg-amber';
    }
    const compTrend = document.getElementById('ind-completion-trend');
    if (compTrend) {
        compTrend.textContent = 'Falta de datos obligatorios';
        compTrend.className = 'card-trend text-amber';
    }

    state.currentStep = 1;
    showStep(1);
    
    dom.clientSelect.selectedIndex = 0;
    handleClientSelectChange();
    
    syncFormInputsToState();
    validateCurrentStep();
}

// --- Tab Navigation Switcher ---
function switchTab(tabId) {
    dom.tabButtons.forEach(btn => {
        if (btn.getAttribute('data-tab') === tabId) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    dom.tabContents.forEach(content => {
        if (content.id === `tab-content-${tabId.replace('tab-', '')}`) {
            content.classList.add('active');
        } else {
            content.classList.remove('active');
        }
    });

    // If switching to A.1 EPEC, update project details from C.2 state
    if (tabId === 'tab-a1') {
        updateEpecProjectMeta();
    }

    // If switching to A.1 vs Manual comparison, reset simulation
    if (tabId === 'tab-sim') {
        resetSimFlow();
    }
}

function updateEpecProjectMeta() {
    const data = state.relevamientoData;
    const metaC2 = document.getElementById('meta-rossi-c2');
    const badge = dom.badgeRossiStatus;
    const name = document.getElementById('proj-rossi-name');
    const addr = document.getElementById('proj-rossi-addr');

    if (name) name.textContent = data.clientName;
    if (addr) addr.textContent = data.address;

    const isC2Valid = data.gps.active && data.photos.roof && data.photos.board;
    
    if (metaC2) {
        if (isC2Valid) {
            metaC2.textContent = '✓ Validado (Datos Críticos)';
            metaC2.className = 'text-green';
            if (badge && badge.textContent !== '✓ AROBADO EPEC' && badge.textContent !== '✓ Aprobado EPEC') {
                badge.textContent = 'Listo p/ Autocompletar';
                badge.className = 'proj-badge badge-pending';
            }
        } else {
            metaC2.textContent = '⚠ Incompleto en C.2';
            metaC2.className = 'text-red';
            if (badge && badge.textContent !== '✓ AROBADO EPEC' && badge.textContent !== '✓ Aprobado EPEC') {
                badge.textContent = 'Faltan datos C.2';
                badge.className = 'proj-badge badge-danger';
            }
        }
    }
}

// --- EPEC A.1 Auto-fill Simulation ---
function startEPECAutofill() {
    const data = state.relevamientoData;
    
    dom.btnAutofillEpec.disabled = true;
    dom.btnAutofillEpec.textContent = 'Importando y Validando...';
    
    dom.portalStatusTxt.textContent = 'Autocompletando formulario desde base de datos SolarTech (C.2)...';

    let surfaceText = '';
    if (data.surface === 'chapa') surfaceText = 'Chapa Metálica (Estructura Coplanar)';
    else if (data.surface === 'teja') surfaceText = 'Teja (Salvados Inoxidables)';
    else if (data.surface === 'losa') surfaceText = 'Losa Hormigón (Soporte Lastrado)';
    else surfaceText = 'Membrana / Otro';

    // Sequence of fields to fill
    const steps = [
        { el: dom.epClientName, val: data.clientName },
        { el: dom.epClientCuit, val: '20-30456123-9' },
        { el: dom.epAddress, val: data.address },
        { el: dom.epClientNum, val: '1092-8876-001' },
        { el: dom.epMeterNum, val: '9928172-B' },
        { el: dom.epOrientation, val: `${data.orientation} - Azimut ${data.angle}°` },
        { el: dom.epSurface, val: surfaceText },
        { el: dom.epPower, val: '5.0 kW (Inyección Limitada)' },
        { el: dom.epModel, val: 'Growatt 5000TL3-S (Homologado)' },
        { el: dom.epGps, val: data.gps.active ? `${data.gps.lat}, ${data.gps.lng}` : '-31.41703, -64.18356' }
    ];

    let currentStep = 0;
    
    function fillNextField() {
        if (currentStep < steps.length) {
            const step = steps[currentStep];
            step.el.value = step.val;
            step.el.classList.add('filled-field');
            
            try {
                const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(600, audioCtx.currentTime);
                gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
                gain.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.05);
            } catch(e) {}

            currentStep++;
            setTimeout(fillNextField, 180);
        } else {
            dom.portalValBox.classList.remove('hidden');
            dom.btnPortalSubmit.disabled = false;
            dom.btnAutofillEpec.textContent = '✓ Autocompletado Exitoso';
            dom.portalStatusTxt.textContent = 'Formularios 1A y 1B validados. Listos para ser presentados digitalmente.';
        }
    }

    fillNextField();
}

// --- EPEC A.1 Submission ---
function submitEPECForm() {
    dom.portalSuccessOverlay.classList.remove('hidden');
    
    // Animate EPEC A.1 KPIs
    animateValue('kpi-epec-reject', 24, 2, 800);
    animateValue('kpi-epec-time', 45, 3, 800, " días");

    // Add glowing border optimization
    document.querySelectorAll('.a1-kpi-card').forEach(card => {
        card.classList.add('kpi-optimized');
    });

    // Toggle color classes on values to green
    const rejectVal = document.getElementById('kpi-epec-reject');
    if (rejectVal) {
        rejectVal.classList.remove('text-red');
        rejectVal.classList.add('text-green');
    }
    const timeVal = document.getElementById('kpi-epec-time');
    if (timeVal) {
        timeVal.classList.remove('text-red');
        timeVal.classList.add('text-green');
    }

    if (dom.badgeRossiStatus) {
        dom.badgeRossiStatus.textContent = '✓ Aprobado EPEC';
        dom.badgeRossiStatus.className = 'proj-badge badge-success';
    }

    if (dom.btnAutofillEpec) {
        dom.btnAutofillEpec.classList.add('hidden');
    }
}

function closeEPECSuccessOverlay() {
    dom.portalSuccessOverlay.classList.add('hidden');
}

// --- Simulación (Manual vs Digital) Logic ---

function setSimulationMode(mode) {
    if (state.simActive) return;
    state.simMode = mode;
    
    dom.btnSimManual.classList.toggle('active', mode === 'manual');
    dom.btnSimDigital.classList.toggle('active', mode === 'digital');
    
    resetSimFlow();
}

function clearSimGrid() {
    // Clear engineering cells
    dom.cellEngClient.textContent = '...';
    dom.cellEngAddr.textContent = '...';
    dom.cellEngGps.textContent = '...';
    dom.cellEngPower.textContent = '...';
    dom.cellEngInverter.textContent = '...';
    
    // Add pending-cell class
    [dom.cellEngClient, dom.cellEngAddr, dom.cellEngGps, dom.cellEngPower, dom.cellEngInverter].forEach(c => {
        c.classList.add('pending-cell');
    });
    
    // Clear row highlights
    [dom.rowEngClient, dom.rowEngAddr, dom.rowEngGps, dom.rowEngPower, dom.rowEngInverter].forEach(r => {
        r.classList.remove('highlight-error-row', 'highlight-success-row');
    });
    
    // Clear EPEC inputs
    [dom.simEpClient, dom.simEpAddr, dom.simEpGps, dom.simEpPower, dom.simEpInverter].forEach(input => {
        input.value = '';
        input.classList.remove('error-field', 'success-field');
    });
    
    // Reset status box
    dom.simStatusBox.className = 'sim-status-box';
    dom.simStatusBox.innerHTML = `
        <span class="status-icon">⏳</span>
        <span id="sim-status-text">Formulario vacío. Inicie la simulación.</span>
    `;
    dom.simStatusText = document.getElementById('sim-status-text'); // rebind

    // Reset sidebar KPIs to starting state
    const rejectVal = document.getElementById('sim-kpi-reject-val');
    if (rejectVal) {
        rejectVal.textContent = '--';
        rejectVal.className = 'card-number';
    }
    const timeVal = document.getElementById('sim-kpi-time-val');
    if (timeVal) {
        timeVal.textContent = '--';
        timeVal.className = 'card-number';
    }
    const reworkVal = document.getElementById('sim-kpi-rework-val');
    if (reworkVal) {
        reworkVal.textContent = '--';
        reworkVal.className = 'card-number';
    }
    
    // Clear sidebar KPI descriptions
    const rejectDesc = document.getElementById('sim-kpi-reject-desc');
    if (rejectDesc) rejectDesc.textContent = 'Inicie el flujo para medir impacto.';
    const timeDesc = document.getElementById('sim-kpi-time-desc');
    if (timeDesc) timeDesc.textContent = 'Inicie el flujo para medir impacto.';
    const reworkDesc = document.getElementById('sim-kpi-rework-desc');
    if (reworkDesc) reworkDesc.textContent = 'Inicie el flujo para medir impacto.';

    // Clear KPI card classes
    ['sim-kpi-card-reject', 'sim-kpi-card-time', 'sim-kpi-card-rework'].forEach(id => {
        const card = document.getElementById(id);
        if (card) {
            card.className = 'indicator-card kpi-card-dynamic';
        }
    });
}

function resetSimFlow() {
    clearSimGrid();
    
    dom.btnStartSim.disabled = false;
    dom.btnResetSim.disabled = true;
    dom.btnSimManual.disabled = false;
    dom.btnSimDigital.disabled = false;
    
    dom.simStatusText.textContent = state.simMode === 'manual' ?
        "Modo Manual seleccionado. Presione 'Iniciar Simulación' para ver la propagación de errores." :
        "Modo Digital A.1 seleccionado. Presione 'Iniciar Simulación' para ver la automatización directa.";
}

function playBeep(freq, duration, type = 'sine', volume = 0.05) {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(volume, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch (e) {}
}

function playSuccessSound() {
    playBeep(523.25, 0.1, 'sine', 0.1); // C5
    setTimeout(() => playBeep(659.25, 0.1, 'sine', 0.1), 100); // E5
    setTimeout(() => playBeep(783.99, 0.15, 'sine', 0.1), 200); // G5
    setTimeout(() => playBeep(1046.50, 0.3, 'sine', 0.15), 300); // C6
}

function playFailureAlarm() {
    playBeep(330, 0.25, 'sawtooth', 0.15); // E4
    setTimeout(() => playBeep(293.66, 0.25, 'sawtooth', 0.15), 250); // D4
    setTimeout(() => playBeep(261.63, 0.5, 'sawtooth', 0.2), 500); // C4
}

function typeField(element, text, callback) {
    let index = 0;
    element.value = '';
    
    function type() {
        if (index < text.length) {
            element.value += text[index];
            index++;
            playBeep(600 + (index * 20), 0.04, 'sine', 0.03); // type sound
            setTimeout(type, 30);
        } else {
            if (callback) callback();
        }
    }
    type();
}

function runFlowSimulation() {
    state.simActive = true;
    dom.btnStartSim.disabled = true;
    dom.btnResetSim.disabled = true;
    dom.btnSimManual.disabled = true;
    dom.btnSimDigital.disabled = true;
    
    // Clear engineering and EPEC fields
    clearSimGrid();
    
    const isManual = state.simMode === 'manual';
    const pipeSpeed = isManual ? 1800 : 700;
    
    // Step 1: Animate Advisor -> Engineering
    dom.simStatusText.textContent = isManual ? 
        "Copiando datos de Comercial a Ingeniería... (Proceso manual lento)" :
        "Sincronizando base de datos de relevamiento (C.2) con Ingeniería...";
    
    const activeClass = isManual ? 'active-manual' : 'active-digital';
    dom.pipeAdvEngLine.classList.add(activeClass);
    
    // Play transition sound
    playBeep(400, 0.15, isManual ? 'sawtooth' : 'sine');
    
    setTimeout(() => {
        dom.pipeAdvEngLine.classList.remove(activeClass);
        
        // Populate Engineering Card
        if (isManual) {
            dom.cellEngClient.textContent = "Familia Rossi";
            dom.cellEngAddr.textContent = "Av. Colón 1250";
            // Swap digits in GPS coordinates: -31.41703 -> -31.47103 (typo)
            dom.cellEngGps.textContent = "-31.47103, -64.18356";
            dom.cellEngGps.classList.remove('pending-cell');
            dom.cellEngClient.classList.remove('pending-cell');
            dom.cellEngAddr.classList.remove('pending-cell');
            
            dom.rowEngGps.classList.add('highlight-error-row');
            
            dom.cellEngPower.textContent = "5.0 kW";
            dom.cellEngPower.classList.remove('pending-cell');
            dom.cellEngInverter.textContent = "Growatt 5000TL3-S";
            dom.cellEngInverter.classList.remove('pending-cell');
            
            dom.simStatusText.textContent = "Ingeniería recibe los datos del Asesor. Se comete un error manual de transcripción al copiar las coordenadas GPS (-31.47103 en lugar de -31.41703).";
            playBeep(220, 0.3, 'triangle');
        } else {
            dom.cellEngClient.textContent = "Familia Rossi";
            dom.cellEngAddr.textContent = "Av. Colón 1250";
            dom.cellEngGps.textContent = "-31.41703, -64.18356";
            dom.cellEngPower.textContent = "5.0 kW";
            dom.cellEngInverter.textContent = "Growatt 5000TL3-S";
            
            // Remove pending class
            [dom.cellEngClient, dom.cellEngAddr, dom.cellEngGps, dom.cellEngPower, dom.cellEngInverter].forEach(c => {
                c.classList.remove('pending-cell');
            });
            
            // Highlight all rows as success green
            [dom.rowEngClient, dom.rowEngAddr, dom.rowEngGps, dom.rowEngPower, dom.rowEngInverter].forEach(r => {
                r.classList.add('highlight-success-row');
            });
            
            dom.simStatusText.textContent = "Ingeniería recibe la información en tiempo real. Datos validados automáticamente sin errores.";
            playBeep(600, 0.1, 'sine');
        }
        
        // Wait and start Step 2: Engineering -> Admin -> EPEC
        setTimeout(() => {
            dom.simStatusText.textContent = isManual ?
                "Administrativo transcribiendo datos a mano de la planilla al portal EPEC..." :
                "Transmitiendo datos del diseño validados al portal de EPEC (A.1)...";
            dom.pipeEngAdminLine.classList.add(activeClass);
            playBeep(450, 0.15, isManual ? 'sawtooth' : 'sine');
            
            setTimeout(() => {
                dom.pipeEngAdminLine.classList.remove(activeClass);
                
                // Typing animation into EPEC Portal
                if (isManual) {
                    typeField(dom.simEpClient, "Familia Rossi", () => {
                        // Typos introduced by manual copying
                        typeField(dom.simEpAddr, "Av. Colón 1205", () => { // 1205 instead of 1250
                            dom.simEpAddr.classList.add('error-field');
                            playBeep(200, 0.1, 'sawtooth');
                            
                            typeField(dom.simEpGps, "-31.47103, -64.18356", () => { // GPS error copied
                                dom.simEpGps.classList.add('error-field');
                                playBeep(200, 0.1, 'sawtooth');
                                
                                typeField(dom.simEpPower, "50 kW", () => { // 50 instead of 5.0 (missing decimal)
                                    dom.simEpPower.classList.add('error-field');
                                    playBeep(200, 0.1, 'sawtooth');
                                    
                                    typeField(dom.simEpInverter, "Growat 5000", () => { // Spelling mistake
                                        dom.simEpInverter.classList.add('error-field');
                                        playBeep(200, 0.1, 'sawtooth');
                                        
                                        // Final rejection status
                                        dom.simStatusBox.classList.add('rejected');
                                        dom.simStatusBox.innerHTML = `
                                            <span class="status-icon">❌</span>
                                            <span><strong>TRÁMITE RECHAZADO POR EPEC</strong><br>
                                            - Coordenadas GPS fuera del radio de suministro.<br>
                                            - Domicilio Av. Colón 1205 no coincide con la Factura.<br>
                                            - Inversor 'Growat' no está homologado en la provincia.<br>
                                            - Potencia de 50kW supera el límite residencial admisible.<br>
                                            <strong>Resultado: Rechazado. +45 días de retraso estimado.</strong></span>
                                        `;
                                        dom.simStatusText.textContent = "El trámite es RECHAZADO por EPEC debido a discrepancias en el domicilio, coordenadas GPS erróneas y potencia mal declarada.";
                                        
                                        // Animate Dynamic KPIs
                                        animateValue('sim-kpi-reject-val', 0, 24, 800);
                                        animateValue('sim-kpi-time-val', 0, 45, 800, " días");
                                        animateValue('sim-kpi-rework-val', 0, 18, 800);

                                        // Apply red alarm classes
                                        ['sim-kpi-reject-val', 'sim-kpi-time-val', 'sim-kpi-rework-val'].forEach(id => {
                                            const val = document.getElementById(id);
                                            if (val) {
                                                val.classList.add('text-red');
                                            }
                                        });

                                        ['sim-kpi-card-reject', 'sim-kpi-card-time', 'sim-kpi-card-rework'].forEach(id => {
                                            const card = document.getElementById(id);
                                            if (card) {
                                                card.classList.add('kpi-card-rejected');
                                            }
                                        });

                                        // Update descriptions
                                        document.getElementById('sim-kpi-reject-desc').textContent = "Pérdida de factibilidad por transcripción errónea.";
                                        document.getElementById('sim-kpi-time-desc').textContent = "Demoras de +45 días por rechazo burocrático.";
                                        document.getElementById('sim-kpi-rework-desc').textContent = "Ingeniería obligada a rediseñar y re-presentar.";

                                        playFailureAlarm();
                                        
                                        dom.btnResetSim.disabled = false;
                                        state.simActive = false;
                                    });
                                });
                            });
                        });
                    });
                } else {
                    // Digital auto-fill is instant and correct
                    setTimeout(() => {
                        dom.simEpClient.value = "Familia Rossi";
                        dom.simEpAddr.value = "Av. Colón 1250, Alberdi, Córdoba";
                        dom.simEpGps.value = "-31.41703, -64.18356";
                        dom.simEpPower.value = "5.0 kW";
                        dom.simEpInverter.value = "Growatt 5000TL3-S (Homologado)";
                        
                        [dom.simEpClient, dom.simEpAddr, dom.simEpGps, dom.simEpPower, dom.simEpInverter].forEach(input => {
                            input.classList.add('success-field');
                        });
                        
                        dom.simStatusBox.classList.add('approved');
                        dom.simStatusBox.innerHTML = `
                            <span class="status-icon">✓</span>
                            <span><strong>TRÁMITE APROBADO EN EPEC (3 DÍAS)</strong><br>
                            - Dirección de Factura y GPS validadas en origen.<br>
                            - Equipo homologado verificado digitalmente.<br>
                            - Potencia de inyección declarada sin discrepancias.<br>
                            <strong>Resultado: Aprobación inmediata. Cliente conectado a la red.</strong></span>
                        `;
                        dom.simStatusText.textContent = "Trámite EPEC aprobado de forma inmediata. El flujo digital integrado (A.1) elimina el 100% de los errores de tipeo y las demoras administrativas.";
                        
                        // Animate Dynamic KPIs
                        animateValue('sim-kpi-reject-val', 0, 2, 800);
                        animateValue('sim-kpi-time-val', 0, 3, 800, " días");
                        animateValue('sim-kpi-rework-val', 0, 5, 800);

                        // Apply green success classes
                        ['sim-kpi-reject-val', 'sim-kpi-time-val', 'sim-kpi-rework-val'].forEach(id => {
                            const val = document.getElementById(id);
                            if (val) {
                                val.classList.add('text-green');
                            }
                        });

                        ['sim-kpi-card-reject', 'sim-kpi-card-time', 'sim-kpi-card-rework'].forEach(id => {
                            const card = document.getElementById(id);
                            if (card) {
                                card.classList.add('kpi-card-approved');
                            }
                        });

                        // Update descriptions
                        document.getElementById('sim-kpi-reject-desc').textContent = "El 98% de los trámites se aprueban sin correcciones.";
                        document.getElementById('sim-kpi-time-desc').textContent = "Conexión ágil a la red de Balance Neto.";
                        document.getElementById('sim-kpi-rework-desc').textContent = "Datos consistentes importados desde C.2.";

                        playSuccessSound();
                        
                        dom.btnResetSim.disabled = false;
                        state.simActive = false;
                    }, 500);
                }
            }, pipeSpeed);
        }, 1800);
    }, pipeSpeed);
}

window.addEventListener('DOMContentLoaded', init);

// --- M.2 Warehouse Picking Audit Simulation Logic ---
let m2AuditCount = 0;
let m2RejectsCount = 0;
let m2DisposedCount = 0;

function toggleM2RejectAction() {
    const isRejected = document.querySelector('input[name="m2-status"]:checked').value === 'rejected';
    const box = document.getElementById('m2-reject-action-box');
    if (box) {
        if (isRejected) {
            box.classList.remove('hidden');
            updateM2RejectInfoText();
        } else {
            box.classList.add('hidden');
        }
    }
}

function updateM2RejectInfoText() {
    const dest = document.getElementById('m2-reject-destination').value;
    const txt = document.getElementById('m2-reject-info-text');
    if (txt) {
        if (dest === 'claim') {
            txt.textContent = "Se generará evidencia formal firmada digitalmente para reclamar la garantía del fabricante.";
        } else {
            txt.textContent = "Derivación ecológica: El material se catalogará y enviará al Centro de Reciclaje RAEE homologado.";
        }
    }
}

function handleM2AuditSubmit() {
    const typeSelect = document.getElementById('m2-material-type');
    const typeText = typeSelect.options[typeSelect.selectedIndex].text;
    const serial = document.getElementById('m2-serial-num').value.trim();
    const supplier = document.getElementById('m2-supplier').value.trim();
    
    if (!serial || !supplier) {
        alert("Por favor complete todos los campos obligatorios (*).");
        return;
    }
    
    const isApproved = document.querySelector('input[name="m2-status"]:checked').value === 'approved';
    const dest = document.getElementById('m2-reject-destination').value;
    
    // Add row to log table
    const tableBody = document.getElementById('m2-audit-log-table').querySelector('tbody');
    const emptyRow = tableBody.querySelector('.empty-log-row');
    if (emptyRow) {
        emptyRow.remove();
    }
    
    m2AuditCount++;
    if (!isApproved) {
        m2RejectsCount++;
        if (dest === 'recycle') {
            m2DisposedCount++;
        }
    }
    
    const tr = document.createElement('tr');
    
    let badgeClass = isApproved ? 'approved' : 'rejected';
    let badgeText = isApproved ? 'Aprobado' : 'Rechazado';
    
    let actionText = '';
    if (isApproved) {
        actionText = '<span class="audit-action-text">Listo para despacho</span>';
    } else {
        if (dest === 'claim') {
            actionText = '<span class="audit-action-text claim-green">Reclamo Garantía</span>';
        } else {
            actionText = '<span class="audit-action-text recycle-blue">Disposición Eco</span>';
        }
    }
    
    tr.innerHTML = `
        <td style="font-family: monospace; font-weight:700;">${serial}</td>
        <td>${typeText}</td>
        <td><span class="badge-audit-status ${badgeClass}">${badgeText}</span></td>
        <td>${actionText}</td>
    `;
    
    tableBody.insertBefore(tr, tableBody.firstChild);
    
    // Play sounds
    if (isApproved) {
        if (typeof playBeep === 'function') {
            playBeep(523.25, 0.08, 'sine', 0.08); // Sweet high note
            setTimeout(() => playBeep(659.25, 0.1, 'sine', 0.08), 80);
        }
    } else {
        if (typeof playBeep === 'function') {
            playBeep(293.66, 0.12, 'sawtooth', 0.1); // Alarm low note
            setTimeout(() => playBeep(220, 0.15, 'sawtooth', 0.1), 120);
        }
    }
    
    // Update KPIs
    // 1. Audit Completeness: from 0% goes straight to 100% on first log, staying at 100%
    animateValue('m2-audit-val', 0, 100, 500, "%");
    const auditCard = document.getElementById('m2-kpi-audited');
    if (auditCard) auditCard.classList.add('active-kpi-glow');
    
    // 2. Material Loss: starts at 4.0% and falls to 1.0% as picking audit prevents failures
    const targetLoss = isApproved ? 1.0 : 1.5; // Slightly higher if we keep submitting rejections
    const currentLoss = parseFloat(document.getElementById('m2-loss-val').textContent);
    animateValueFloat('m2-loss-val', currentLoss, targetLoss, 800, "%");
    const lossCard = document.getElementById('m2-kpi-loss');
    if (lossCard) lossCard.classList.add('active-kpi-glow');
    
    // 3. Responsible Disposal: is 100% of rejected items
    if (!isApproved) {
        animateValue('m2-disposal-val', 0, 100, 500, "%");
        const disposalCard = document.getElementById('m2-kpi-disposal');
        if (disposalCard) disposalCard.classList.add('active-kpi-glow');
    }
    
    // Reset form fields slightly
    document.getElementById('m2-serial-num').value = 'JK-' + Math.floor(10000000 + Math.random() * 90000000) + '-X';
    // Reset checkboxes
    document.getElementById('chk-m2-integrity').checked = true;
    document.getElementById('chk-m2-frame').checked = true;
    document.getElementById('chk-m2-diodes').checked = true;
    document.getElementById('chk-m2-pins').checked = true;
    
    // Reset status radio
    document.querySelector('input[name="m2-status"][value="approved"]').checked = true;
    toggleM2RejectAction();
}

function handleM2SimulateDefect() {
    // Fill values representing a micro-crack failure
    document.getElementById('m2-material-type').value = 'panel';
    document.getElementById('m2-serial-num').value = 'JK-99411032-ERR';
    document.getElementById('m2-supplier').value = 'JinkoSolar Holding Co.';
    
    // Mark checkboxes
    document.getElementById('chk-m2-integrity').checked = false; // Micro-crack detected!
    document.getElementById('chk-m2-frame').checked = true;
    document.getElementById('chk-m2-diodes').checked = true;
    document.getElementById('chk-m2-pins').checked = true;
    
    // Check radio
    document.querySelector('input[name="m2-status"][value="rejected"]').checked = true;
    toggleM2RejectAction();
    
    // Play alert beep
    if (typeof playBeep === 'function') {
        playBeep(330, 0.15, 'triangle', 0.08);
    }
}

// Helper to animate float values
function animateValueFloat(id, start, end, duration, suffix = "%") {
    const obj = document.getElementById(id);
    if (!obj) return;
    const range = end - start;
    let current = start;
    const steps = 40;
    const increment = range / steps;
    const stepTime = duration / steps;
    let stepCount = 0;
    
    if (range === 0) {
        obj.textContent = end.toFixed(1) + suffix;
        return;
    }
    
    const timer = setInterval(() => {
        current += increment;
        stepCount++;
        obj.textContent = current.toFixed(1) + suffix;
        if (stepCount >= steps) {
            clearInterval(timer);
            obj.textContent = end.toFixed(1) + suffix;
        }
    }, stepTime);
}

// Toggle Dashboard Theme (Modo Claro / Modo Oscuro)
function toggleDashboardTheme() {
    const dbContainer = document.getElementById('epec-dashboard-container');
    if (dbContainer) {
        dbContainer.classList.toggle('dark-mode');
        
        // Update the button content
        const btn = document.getElementById('btn-db-theme-toggle');
        if (btn) {
            if (dbContainer.classList.contains('dark-mode')) {
                btn.innerHTML = '<span>☀️ Modo Claro</span>';
            } else {
                btn.innerHTML = '<span>🌙 Modo Oscuro</span>';
            }
        }
    }
}

