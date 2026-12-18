
import axios from 'axios';

class SubmitResults {
    constructor(global, utils) {
        this.global = global;
        this.utils = utils;

        this.api = axios.create({
            baseURL: this.global.APIURL,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        this.endpoints = {
            contests: 'contests',
            lgas: 'lga',
            wards: 'wards',
            pollingUnits: 'polling-units',
            results: 'result'
        };

        // The login component must save the token in sessionStorage.
        this.tokenKey = 'token';

        this.contests = [];
        this.selectedContest = null;

        this.init();
    }

    init() {
        this.cacheElements();
        this.bindEvents();

        // These dropdowns start disabled until their parent is selected.
        this.resetSelect(this.wardSelect, 'Select ward');
        this.resetSelect(this.pollingUnitSelect, 'Select polling unit');

        this.loadContests();
        this.loadLGAs();
    }

    cacheElements() {
        this.form = document.getElementById('resultForm');

        this.contestSelect = document.getElementById('contest');
        this.lgaSelect = document.getElementById('lga');
        this.wardSelect = document.getElementById('ward');
        this.pollingUnitSelect = document.getElementById('pollingUnit');

        this.contestDetails = document.getElementById('contestDetails');
        this.electionName = document.getElementById('electionName');
        this.contestOffice = document.getElementById('contestOffice');
        this.constituencyName = document.getElementById('constituencyName');

        this.candidateContainer = document.getElementById('candidateContainer');
        this.alertContainer = document.getElementById('alertContainer');

        this.submitButton = document.getElementById('submitButton');
    }

    bindEvents() {
        this.contestSelect.addEventListener('change', () => {
            this.handleContestChange();
        });

        this.lgaSelect.addEventListener('change', () => {
            this.loadWards(this.lgaSelect.value);
        });

        this.wardSelect.addEventListener('change', () => {
            this.loadPollingUnits(this.wardSelect.value);
        });

        this.form.addEventListener('submit', (event) => {
            this.submitResult(event);
        });

        this.form.addEventListener('reset', () => {
            this.resetFormState();
        });
    }

    getToken() {
        return sessionStorage.getItem(this.tokenKey);
    }

    getAuthConfig() {
        const token = this.getToken();

        if (!token) {
            throw new Error(
                'Authentication token not found. Please log in again.'
            );
        }

        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };
    }

    async loadContests() {
        try {
            const response = await this.api.get(this.endpoints.contests);

            this.contests = response.data.data || [];

            this.populateSelect(
                this.contestSelect,
                this.contests,
                'Select contest'
            );

        } catch (error) {
            this.showAlert('Unable to load election contests.', 'danger');
            console.error(error);
        }
    }

    async loadLGAs() {
        try {
            const response = await this.api.get(
                this.endpoints.lgas,
                this.getAuthConfig()
            );

            const lgas = response.data.data || [];

            this.populateSelect(
                this.lgaSelect,
                lgas,
                'Select LGA'
            );

        } catch (error) {
            this.showAlert('Unable to load LGAs.', 'danger');
            console.error(error);
        }
    }

    handleContestChange() {
        const contestId = this.contestSelect.value;

        this.selectedContest = null;
        this.contestDetails.classList.add('d-none');

        this.candidateContainer.innerHTML = `
            <div class="empty-state">
                <p>Select a contest to load its candidates.</p>
            </div>
        `;

        if (!contestId) return;

        const contest = this.contests.find(
            item => item._id === contestId
        );

        if (!contest) {
            this.showAlert('Selected contest was not found.', 'danger');
            return;
        }

        this.selectedContest = contest;

        this.displayContestDetails(contest);
        this.renderCandidates(contest.candidates);
    }

    displayContestDetails(contest) {
        this.electionName.textContent = contest.election?.name || '-';

        this.contestOffice.textContent = contest.office || '-';

        this.constituencyName.textContent =
            contest.constituency?.name || '-';

        this.contestDetails.classList.remove('d-none');
    }

    renderCandidates(candidates = []) {
        this.candidateContainer.innerHTML = '';

        if (!candidates.length) {
            this.candidateContainer.innerHTML = `
                <div class="empty-state">
                    <p>No candidates found for this contest.</p>
                </div>
            `;
            return;
        }

        candidates.forEach(candidate => {
            const card = document.createElement('div');
            card.className = 'candidate-card';

            const info = document.createElement('div');
            info.className = 'candidate-info';

            const name = document.createElement('h3');
            name.textContent = candidate.name;

            const party = document.createElement('p');
            party.textContent =
                `${candidate.party || ''} (${candidate.partyAbbreviation || ''})`;

            info.append(name, party);

            const inputWrapper = document.createElement('div');
            inputWrapper.className = 'candidate-votes';

            const label = document.createElement('label');
            label.className = 'form-label';
            label.textContent = 'Votes scored';

            const input = document.createElement('input');
            input.type = 'number';
            input.className = 'form-control candidate-vote';
            input.min = '0';
            input.step = '1';
            input.required = true;
            input.dataset.candidateId = candidate._id;
            input.value = '0';

            inputWrapper.append(label, input);
            card.append(info, inputWrapper);

            this.candidateContainer.appendChild(card);
        });
    }

    async loadWards(lgaId) {
        // Clear the previous ward and polling unit selections.
        this.resetSelect(this.wardSelect, 'Select ward');
        this.resetSelect(this.pollingUnitSelect, 'Select polling unit');

        if (!lgaId) return;

        try {
            const response = await this.api.get(
                this.endpoints.wards,
                {
                    params: {
                        lga: lgaId
                    },
                    ...this.getAuthConfig()
                }
            );

            const wards = response.data.data || [];

            this.populateSelect(
                this.wardSelect,
                wards,
                'Select ward'
            );

            this.wardSelect.disabled = false;

            if (!wards.length) {
                this.showAlert(
                    'No wards were found under this LGA.',
                    'warning'
                );
            }

        } catch (error) {
            this.showAlert('Unable to load wards.', 'danger');
            console.error(error);
        }
    }

    async loadPollingUnits(wardId) {
        // Clear the previous polling unit selection.
        this.resetSelect(
            this.pollingUnitSelect,
            'Select polling unit'
        );

        if (!wardId) return;

        try {
            const response = await this.api.get(
                this.endpoints.pollingUnits,
                {
                    params: {
                        ward: wardId
                    },
                    ...this.getAuthConfig()
                }
            );

            const pollingUnits = response.data.data || [];

            this.populateSelect(
                this.pollingUnitSelect,
                pollingUnits,
                'Select polling unit'
            );

            this.pollingUnitSelect.disabled = false;

            if (!pollingUnits.length) {
                this.showAlert(
                    'No polling units were found under this ward.',
                    'warning'
                );
            }

        } catch (error) {
            this.showAlert('Unable to load polling units.', 'danger');
            console.error(error);
        }
    }

    populateSelect(select, items, placeholder) {
        select.innerHTML = '';

        const option = document.createElement('option');
        option.value = '';
        option.textContent = placeholder;

        select.appendChild(option);

        items.forEach(item => {
            const option = document.createElement('option');

            option.value = item._id;
            option.textContent = item.name;

            select.appendChild(option);
        });
    }

    resetSelect(select, placeholder) {
        select.innerHTML = '';

        const option = document.createElement('option');
        option.value = '';
        option.textContent = placeholder;

        select.appendChild(option);
        select.value = '';
        select.disabled = true;
    }

    resetFormState() {
        this.selectedContest = null;

        this.contestDetails.classList.add('d-none');

        this.resetSelect(this.wardSelect, 'Select ward');
        this.resetSelect(
            this.pollingUnitSelect,
            'Select polling unit'
        );

        this.candidateContainer.innerHTML = `
            <div class="empty-state">
                <p>Select a contest to load its candidates.</p>
            </div>
        `;
    }

    async submitResult(event) {
        event.preventDefault();

        if (!this.selectedContest) {
            this.showAlert('Please select a contest.', 'danger');
            return;
        }

        if (!this.lgaSelect.value ||
            !this.wardSelect.value ||
            !this.pollingUnitSelect.value) {
            this.showAlert(
                'Please select an LGA, ward and polling unit.',
                'danger'
            );
            return;
        }

        const candidateInputs =
            this.candidateContainer.querySelectorAll('.candidate-vote');

        const candidateResults = Array.from(candidateInputs).map(input => ({
            candidate: input.dataset.candidateId,
            votes: Number(input.value)
        }));

        const payload = {
            contest: this.selectedContest._id,
            pollingUnit: this.pollingUnitSelect.value,
            candidateResults,
            registeredVoters: Number(
                document.getElementById('registeredVoters').value
            ),
            accreditedVoters: Number(
                document.getElementById('accreditedVoters').value
            ),
            rejectedVotes: Number(
                document.getElementById('rejectedVotes').value
            )
        };

        try {
            this.submitButton.disabled = true;
            this.submitButton.textContent = 'Submitting...';

            //show spinner
            this.utils.showSpinner()
            const response = await this.api.post(
                this.endpoints.results,
                payload,
                this.getAuthConfig()
            );

          

            this.showAlert(
                response.data.message || 'Result submitted successfully.',
                'success'
            );

            this.form.reset();

        } catch (error) {
            const message =
                error.response?.data?.message ||
                error.message ||
                'Unable to submit result.';

            this.showAlert(message, 'danger');
            console.error(error);

        } finally {
            // remove spinner
             this.utils.removeSpinner()
            this.submitButton.disabled = false;
            this.submitButton.innerHTML =
                '<i class="bi bi-send me-2"></i> Submit Results';
        }
    }

    showAlert(message, type) {
        this.alertContainer.textContent = '';

        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.textContent = message;

        this.alertContainer.appendChild(alert);
    }
}

export default SubmitResults;
