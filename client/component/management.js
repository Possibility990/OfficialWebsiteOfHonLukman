import newsAPI from '../services/newsAPI';
import axios from 'axios';

class Management {
    constructor(global) {
        this.global = global;

        this.endpoints = {
            contests: 'contests',
            results: 'result',
            adminOverview: 'result/admin'
        };

        this.tokenKey = 'token';

        this.contests = [];
        this.selectedContest = null;
        this.submittedResults = [];

        this.currentResult = null;
        this.isSubmitting = false;

        this.init();
    }

    init() {
        this.cacheElements();
        this.bindEvents();
        this.loadContests();
    }

    cacheElements() {
        this.contestSelect = document.getElementById('contestSelect');

        this.submittedResultsBody = document.getElementById(
            'submittedResultsBody'
        );

        this.outstandingPollingUnitsBody = document.getElementById(
            'outstandingPollingUnitsBody'
        );

        this.sidebar = document.getElementById('sidebar');
        this.sidebarToggle = document.getElementById('sidebarToggle');
        this.sidebarOverlay = document.getElementById('sidebarOverlay');

        this.updateResultModal = document.getElementById(
            'updateResultModal'
        );

        this.updateResultForm = document.getElementById(
            'updateResultForm'
        );

        this.updateResultFields = document.getElementById(
            'updateResultFields'
        );

        this.closeUpdateModalButton = document.getElementById(
            'closeUpdateModal'
        );

        this.cancelUpdateButton = document.getElementById(
            'cancelUpdate'
        );

        this.saveUpdatedResultButton = document.getElementById(
            'saveUpdatedResult'
        );
    }

    bindEvents() {
        this.contestSelect.addEventListener('change', () => {
            this.handleContestChange();
        });

        this.submittedResultsBody.addEventListener('click', (event) => {
            this.handleResultAction(event);
        });

        this.updateResultForm.addEventListener('submit', (event) => {
            this.updateResult(event);
        });

        this.closeUpdateModalButton.addEventListener('click', () => {
            this.closeUpdateModal();
        });

        this.cancelUpdateButton.addEventListener('click', () => {
            this.closeUpdateModal();
        });

        this.updateResultModal.addEventListener('click', (event) => {
            if (event.target === this.updateResultModal) {
                this.closeUpdateModal();
            }
        });

        this.sidebarToggle.addEventListener('click', () => {
            this.toggleSidebar();
        });

        this.sidebarOverlay.addEventListener('click', () => {
            this.closeSidebar();
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                this.closeSidebar();
                this.closeUpdateModal();
            }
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

    getApiUrl(endpoint) {
        return `${this.global.APIURL}${endpoint}`;
    }

    async loadContests() {
        try {
            const response = await newsAPI.getNews(
                this.endpoints.contests,
                this.global
            );

            this.contests = response.data.data || [];

            this.populateContestSelect();

        } catch (error) {
            console.error('Unable to load contests:', error);

            this.setSelectMessage('Unable to load contests.');
        }
    }

    populateContestSelect() {
        this.contestSelect.innerHTML = '';

        const defaultOption = document.createElement('option');

        defaultOption.value = '';
        defaultOption.textContent = 'Select contest';

        this.contestSelect.appendChild(defaultOption);

        this.contests.forEach((contest) => {
            const option = document.createElement('option');

            option.value = contest._id;

            option.textContent =
                contest.name ||
                contest.election?.name ||
                contest.office ||
                'Unnamed contest';

            this.contestSelect.appendChild(option);
        });
    }

    setSelectMessage(message) {
        this.contestSelect.innerHTML = '';

        const option = document.createElement('option');

        option.value = '';
        option.textContent = message;

        this.contestSelect.appendChild(option);
    }

    async handleContestChange() {
        const contestId = this.contestSelect.value;

        this.selectedContest = null;
        this.submittedResults = [];

        this.setTableMessage(
            this.submittedResultsBody,
            5,
            'Select a contest to view submitted results.'
        );

        this.setTableMessage(
            this.outstandingPollingUnitsBody,
            4,
            'Select a contest to view outstanding polling units.'
        );

        if (!contestId) return;

        this.selectedContest = this.contests.find(
            (contest) => contest._id === contestId
        );

        if (!this.selectedContest) {
            console.error('Selected contest was not found.');
            return;
        }

        await Promise.all([
            this.loadSubmittedResults(contestId),
            this.loadOutstandingPollingUnits(contestId)
        ]);
    }

    async loadSubmittedResults(contestId) {
        this.setTableMessage(
            this.submittedResultsBody,
            5,
            'Loading submitted results...'
        );

        try {
            const response = await newsAPI.getData(
                `${this.endpoints.results}?contest=${encodeURIComponent(contestId)}`,
                this.global
            );

            /*
             * Your getResultByContest controller returns
             * the result array in response.data.message.
             */
            this.submittedResults = Array.isArray(response.data.message)
                ? response.data.message
                : [];

            this.renderSubmittedResults();

        } catch (error) {
            const status = error.response?.status;

            if (status === 404) {
                this.submittedResults = [];
                this.renderSubmittedResults();
                return;
            }

            console.error('Unable to load submitted results:', error);

            this.setTableMessage(
                this.submittedResultsBody,
                5,
                'Unable to load submitted results.'
            );
        }
    }

    async loadOutstandingPollingUnits(contestId) {
        this.setTableMessage(
            this.outstandingPollingUnitsBody,
            4,
            'Loading outstanding polling units...'
        );

        try {
            const authConfig = this.getAuthConfig();

            const response = await newsAPI.getData(
                `${this.endpoints.adminOverview}/${contestId}`,
                this.global,
                authConfig
            );

            const overview = response.data.data || {};

            const outstanding = overview.outstanding || [];

            this.renderOutstandingPollingUnits(outstanding);

        } catch (error) {
            console.error(
                'Unable to load outstanding polling units:',
                error
            );

            this.setTableMessage(
                this.outstandingPollingUnitsBody,
                4,
                'Unable to load outstanding polling units.'
            );
        }
    }

    renderSubmittedResults() {
        this.submittedResultsBody.innerHTML = '';

        if (!this.submittedResults.length) {
            this.setTableMessage(
                this.submittedResultsBody,
                5,
                'No results have been submitted for this contest.'
            );

            return;
        }

        this.submittedResults.forEach((result) => {
            const pollingUnit = result.pollingUnit || {};
            const ward = pollingUnit.ward || {};
            const lga = ward.lga || {};
            const submittedBy = result.submittedBy || {};

            const row = document.createElement('tr');

            const pollingUnitName =
                pollingUnit.name || 'Unknown polling unit';

            const wardName = ward.name || 'Unknown ward';

            const lgaName = lga.name || 'Unknown LGA';

            const submittedByName =
                submittedBy.name ||
                submittedBy.fullName ||
                submittedBy.email ||
                'Unknown user';

            row.innerHTML = `
                <td>${this.escapeHTML(pollingUnitName)}</td>
                <td>${this.escapeHTML(wardName)}</td>
                <td>${this.escapeHTML(lgaName)}</td>
                <td>${this.escapeHTML(submittedByName)}</td>
                <td>
                    <button
                        type="button"
                        class="management-action edit"
                        data-action="edit"
                        data-result-id="${this.escapeHTML(result._id)}"
                    >
                        <i class="fas fa-edit"></i>
                        Update
                    </button>

                    <button
                        type="button"
                        class="management-action delete"
                        data-action="delete"
                        data-result-id="${this.escapeHTML(result._id)}"
                    >
                        <i class="fas fa-trash"></i>
                        Delete
                    </button>
                </td>
            `;

            this.submittedResultsBody.appendChild(row);
        });
    }

    renderOutstandingPollingUnits(pollingUnits) {
        this.outstandingPollingUnitsBody.innerHTML = '';

        if (!pollingUnits.length) {
            this.setTableMessage(
                this.outstandingPollingUnitsBody,
                4,
                'All polling units have submitted their results.'
            );

            return;
        }

        pollingUnits.forEach((pollingUnit) => {
            const ward = pollingUnit.ward || {};
            const lga = ward.lga || {};

            const row = document.createElement('tr');

            row.innerHTML = `
                <td>${this.escapeHTML(
                    pollingUnit.name || 'Unknown polling unit'
                )}</td>

                <td>${this.escapeHTML(
                    pollingUnit.code || '—'
                )}</td>

                <td>${this.escapeHTML(
                    ward.name || 'Unknown ward'
                )}</td>

                <td>${this.escapeHTML(
                    lga.name || 'Unknown LGA'
                )}</td>
            `;

            this.outstandingPollingUnitsBody.appendChild(row);
        });
    }

    handleResultAction(event) {
        const button = event.target.closest('button[data-action]');

        if (!button) return;

        const resultId = button.dataset.resultId;
        const action = button.dataset.action;

        const result = this.submittedResults.find(
            (item) => item._id === resultId
        );

        if (!result) {
            alert('The selected result could not be found.');
            return;
        }

        if (action === 'edit') {
            this.openUpdateModal(result);
        }

        if (action === 'delete') {
            this.deleteResult(resultId);
        }
    }

    openUpdateModal(result) {
        this.currentResult = result;

        this.updateResultFields.innerHTML = '';

        this.addUpdateField(
            'Registered Voters',
            'registeredVoters',
            result.registeredVoters
        );

        this.addUpdateField(
            'Accredited Voters',
            'accreditedVoters',
            result.accreditedVoters
        );

        this.addUpdateField(
            'Rejected Votes',
            'rejectedVotes',
            result.rejectedVotes
        );

        const sectionTitle = document.createElement('h6');

        sectionTitle.className = 'update-section-title';
        sectionTitle.textContent = 'Candidate Votes';

        this.updateResultFields.appendChild(sectionTitle);

        const candidateResults = result.candidateResults || [];

        candidateResults.forEach((candidateResult, index) => {
            const candidate = candidateResult.candidate;

            const candidateId =
                typeof candidate === 'object'
                    ? candidate._id
                    : candidate;

            const candidateName =
                typeof candidate === 'object'
                    ? candidate.name || candidate.fullName || candidateId
                    : candidateId;

            const field = document.createElement('div');

            field.className = 'update-field';

            const label = document.createElement('label');

            label.textContent = candidateName
                ? `Candidate ${index + 1}: ${candidateName}`
                : `Candidate ${index + 1}`;

            const input = document.createElement('input');

            input.type = 'number';
            input.min = '0';
            input.step = '1';
            input.required = true;
            input.value = candidateResult.votes ?? 0;
            input.dataset.candidateId = candidateId;

            input.className = 'candidate-votes-input';

            field.appendChild(label);
            field.appendChild(input);

            this.updateResultFields.appendChild(field);
        });

        this.updateResultModal.classList.add('show');
        this.updateResultModal.setAttribute('aria-hidden', 'false');
    }

    addUpdateField(labelText, fieldName, value) {
        const field = document.createElement('div');

        field.className = 'update-field';

        const label = document.createElement('label');

        label.textContent = labelText;

        const input = document.createElement('input');

        input.type = 'number';
        input.min = '0';
        input.step = '1';
        input.required = true;
        input.name = fieldName;
        input.value = value ?? 0;

        field.appendChild(label);
        field.appendChild(input);

        this.updateResultFields.appendChild(field);
    }

    async updateResult(event) {
        event.preventDefault();

        if (!this.currentResult || this.isSubmitting) return;

        const formData = new FormData(this.updateResultForm);

        const candidateInputs = this.updateResultFields.querySelectorAll(
            '.candidate-votes-input'
        );

        const candidateResults = Array.from(candidateInputs).map((input) => ({
            candidate: input.dataset.candidateId,
            votes: Number(input.value)
        }));

        const payload = {
            registeredVoters: Number(
                formData.get('registeredVoters')
            ),

            accreditedVoters: Number(
                formData.get('accreditedVoters')
            ),

            rejectedVotes: Number(
                formData.get('rejectedVotes')
            ),

            candidateResults
        };

        const numericValues = [
            payload.registeredVoters,
            payload.accreditedVoters,
            payload.rejectedVotes,
            ...candidateResults.map((item) => item.votes)
        ];

        const hasInvalidValue = numericValues.some(
            (value) => !Number.isInteger(value) || value < 0
        );

        if (hasInvalidValue) {
            alert('Please enter valid non-negative whole numbers.');
            return;
        }

        this.isSubmitting = true;
        this.saveUpdatedResultButton.disabled = true;
        this.saveUpdatedResultButton.textContent = 'Saving...';

        try {
            const authConfig = this.getAuthConfig();

            await axios.put(
                this.getApiUrl(
                    `${this.endpoints.results}/${this.currentResult._id}`
                ),
                payload,
                authConfig
            );

            alert('Result updated successfully.');

            this.closeUpdateModal();

            await Promise.all([
                this.loadSubmittedResults(this.contestSelect.value),
                this.loadOutstandingPollingUnits(this.contestSelect.value)
            ]);

        } catch (error) {
            console.error('Unable to update result:', error);

            alert(
                error.response?.data?.message ||
                'Unable to update result. Please try again.'
            );

        } finally {
            this.isSubmitting = false;
            this.saveUpdatedResultButton.disabled = false;
            this.saveUpdatedResultButton.textContent = 'Save Changes';
        }
    }

    async deleteResult(resultId) {
        const confirmed = window.confirm(
            'Are you sure you want to delete this submitted result?'
        );

        if (!confirmed) return;

        try {
            const authConfig = this.getAuthConfig();

            await axios.delete(
                this.getApiUrl(
                    `${this.endpoints.results}/${resultId}`
                ),
                authConfig
            );

            alert('Result deleted successfully.');

            await Promise.all([
                this.loadSubmittedResults(this.contestSelect.value),
                this.loadOutstandingPollingUnits(this.contestSelect.value)
            ]);

        } catch (error) {
            console.error('Unable to delete result:', error);

            alert(
                error.response?.data?.message ||
                'Unable to delete result. Please try again.'
            );
        }
    }

  closeUpdateModal() {
    // Move focus outside the modal before hiding it
    if (this.updateResultModal.contains(document.activeElement)) {
        this.contestSelect.focus();
    }

    // Hide the modal
    this.updateResultModal.classList.remove('show');
    this.updateResultModal.setAttribute('aria-hidden', 'true');

    // Reset the form
    this.updateResultForm.reset();
    this.updateResultFields.innerHTML = '';

    // Clear the selected result
    this.currentResult = null;
}

    setTableMessage(tbody, columnCount, message) {
        tbody.innerHTML = '';

        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.colSpan = columnCount;
        cell.className = 'table-message';
        cell.textContent = message;

        row.appendChild(cell);
        tbody.appendChild(row);
    }

    escapeHTML(value) {
        return String(value ?? '').replace(/[&<>"']/g, (character) => {
            const characters = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            };

            return characters[character];
        });
    }

    toggleSidebar() {
        this.sidebar.classList.toggle('show');
        this.sidebarOverlay.classList.toggle('show');
    }

    closeSidebar() {
        this.sidebar.classList.remove('show');
        this.sidebarOverlay.classList.remove('show');
    }
}

export default Management;