
class SituationBroadcast {
    constructor(global) {
        this.global = global;
        this.contestId = document.body.dataset.contestId;
        this.refreshInterval = null;
        this.isLoading = false;

        this.init();
    }

    init() {
        if (!this.contestId || this.contestId === 'YOUR_CONTEST_ID') {
            this.setConnectionStatus('CONTEST ID REQUIRED');
            console.error('Add your actual contest ID to the HTML data-contest-id attribute.');
            return;
        }

        this.loadResults();

        this.refreshInterval = setInterval(() => {
            this.loadResults();
        }, 30000);
    }

    async loadResults() {
        if (this.isLoading) return;

        this.isLoading = true;

        try {
            this.setConnectionStatus('UPDATING...');

            const response = await fetch(
                `${this.global.APIURL}contest/${this.contestId}/result-summaries/lgas`
            );

            if (!response.ok) {
                throw new Error(`Request failed: ${response.status}`);
            }

            const result = await response.json();

            if (!result.success || !Array.isArray(result.data)) {
                throw new Error('Unexpected result-summary response.');
            }

            this.renderResults(result.data);

            this.setConnectionStatus('CONNECTED');
            this.setLastUpdated();

        } catch (error) {
            console.error('Unable to load election results:', error);
            this.setConnectionStatus('CONNECTION ERROR');

        } finally {
            this.isLoading = false;
        }
    }

    renderResults(lgaSummaries) {
        const overallResults = this.calculateOverallResults(lgaSummaries);

        this.renderOverallResults(overallResults);
        this.renderLgaResults(lgaSummaries);
        this.renderStatistics(lgaSummaries);
    }

    // Calculate constituency-wide totals using candidate IDs.
    calculateOverallResults(lgaSummaries) {
        const totals = new Map();

        lgaSummaries.forEach(summary => {
            const candidateTotals = summary.candidateTotals || [];

            candidateTotals.forEach(item => {
                const candidate = item.candidate;

                if (!candidate || !candidate._id) return;

                const candidateId = candidate._id;

                if (!totals.has(candidateId)) {
                    totals.set(candidateId, {
                        candidateId,
                        name: candidate.name,
                        party: candidate.party,
                        partyAbbreviation: candidate.partyAbbreviation,
                        votes: 0
                    });
                }

                const candidateResult = totals.get(candidateId);

                candidateResult.votes += Number(item.votes) || 0;
            });
        });

        return Array.from(totals.values())
            .sort((a, b) => b.votes - a.votes);
    }

    renderOverallResults(candidates) {
        const container = document.getElementById('overallCandidateResults');

        if (!container) return;

        container.innerHTML = '';

        const status = document.getElementById('overallStatus');

        const hasReportedResults = candidates.some(candidate =>
            candidate.votes > 0
        );

        if (status) {
            status.textContent = hasReportedResults
                ? 'PROVISIONAL TALLY'
                : 'AWAITING RESULTS';
        }

        if (candidates.length === 0) {
            container.appendChild(
                this.createMessage('Awaiting candidate results.')
            );
            return;
        }

        candidates.forEach((candidate, index) => {
            const card = document.createElement('article');
            card.className = 'candidate-card';

            const position = document.createElement('span');
            position.className = 'candidate-position';
            position.textContent = `#${index + 1}`;

            const name = document.createElement('h3');
            name.className = 'candidate-name';
            name.textContent = candidate.name || 'Candidate';

            const party = document.createElement('p');
            party.className = 'candidate-party';
            party.textContent = candidate.partyAbbreviation
                ? `${candidate.party} (${candidate.partyAbbreviation})`
                : candidate.party || 'Party not available';

            const votes = document.createElement('strong');
            votes.className = 'candidate-votes';
            votes.textContent = this.formatNumber(candidate.votes);

            const votesLabel = document.createElement('span');
            votesLabel.className = 'candidate-votes-label';
            votesLabel.textContent = 'Votes';

            card.append(position, name, party, votes, votesLabel);

            container.appendChild(card);
        });
    }

    renderLgaResults(summaries) {
        const container = document.getElementById('lgaResults');

        if (!container) return;

        container.innerHTML = '';

        if (summaries.length === 0) {
            container.appendChild(
                this.createMessage('No LGA result summaries are available yet.')
            );
            return;
        }

        summaries.forEach(summary => {
            const lga = summary.lga;

            if (!lga || !lga.name) return;

            const totalPollingUnits = Number(summary.totalPollingUnits) || 0;
            const reported = Number(summary.pollingUnitsReported) || 0;
            const outstanding = Number(summary.pollingUnitsOutstanding) || 0;

            const progress = totalPollingUnits > 0
                ? Math.min((reported / totalPollingUnits) * 100, 100)
                : 0;

            const card = document.createElement('article');
            card.className = 'lga-result-card';

            const heading = document.createElement('h3');
            heading.textContent = lga.name.toUpperCase();

            const pollingUnits = document.createElement('p');
            pollingUnits.textContent =
                `${this.formatNumber(totalPollingUnits)} Polling Units`;

            const candidateContainer = document.createElement('div');
            candidateContainer.className = 'lga-candidate-results';

            const candidateTotals = summary.candidateTotals || [];

            const sortedCandidates = [...candidateTotals].sort(
                (a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0)
            );

            if (sortedCandidates.length === 0) {
                candidateContainer.appendChild(
                    this.createMessage('Awaiting candidate results.')
                );
            }

            sortedCandidates.forEach(item => {
                const candidate = item.candidate;

                if (!candidate) return;

                const row = document.createElement('div');
                row.className = 'lga-candidate-row';

                const candidateInfo = document.createElement('span');
                candidateInfo.textContent =
                    `${candidate.name} (${candidate.partyAbbreviation})`;

                const votes = document.createElement('strong');
                votes.textContent = this.formatNumber(item.votes);

                row.append(candidateInfo, votes);
                candidateContainer.appendChild(row);
            });

            const progressContainer = document.createElement('div');
            progressContainer.className = 'lga-progress';

            const progressTrack = document.createElement('div');
            progressTrack.className = 'lga-progress-track';

            const progressBar = document.createElement('div');
            progressBar.style.width = `${progress}%`;

            progressTrack.appendChild(progressBar);

            const progressText = document.createElement('span');
            progressText.textContent =
                `Results received: ${this.formatNumber(reported)} / ${this.formatNumber(totalPollingUnits)}`;

            const outstandingText = document.createElement('span');
            outstandingText.textContent =
                `Outstanding: ${this.formatNumber(outstanding)}`;

            progressContainer.append(
                progressTrack,
                progressText,
                outstandingText
            );

            card.append(
                heading,
                pollingUnits,
                candidateContainer,
                progressContainer
            );

            container.appendChild(card);
        });
    }

    renderStatistics(summaries) {
        const statistics = summaries.reduce((totals, summary) => {
            totals.totalPollingUnits += Number(summary.totalPollingUnits) || 0;
            totals.resultsReceived += Number(summary.pollingUnitsReported) || 0;
            totals.resultsOutstanding += Number(summary.pollingUnitsOutstanding) || 0;

            return totals;
        }, {
            totalPollingUnits: 0,
            resultsReceived: 0,
            resultsOutstanding: 0
        });

        const {
            totalPollingUnits,
            resultsReceived,
            resultsOutstanding
        } = statistics;

        const hasCoverageData = summaries.length > 0;

        const progress = totalPollingUnits > 0
            ? (resultsReceived / totalPollingUnits) * 100
            : 0;

        this.setText(
            'totalPollingUnits',
            hasCoverageData ? this.formatNumber(totalPollingUnits) : '--'
        );

        this.setText(
            'resultsReceived',
            hasCoverageData ? this.formatNumber(resultsReceived) : '--'
        );

        this.setText(
            'resultsOutstanding',
            hasCoverageData ? this.formatNumber(resultsOutstanding) : '--'
        );

        this.setText(
            'collectionProgress',
            hasCoverageData ? `${progress.toFixed(1)}%` : '--%'
        );
    }

    createMessage(message) {
        const element = document.createElement('p');
        element.className = 'no-results-message';
        element.textContent = message;

        return element;
    }

    setText(elementId, value) {
        const element = document.getElementById(elementId);

        if (element) {
            element.textContent = value;
        }
    }

    formatNumber(number) {
        return (Number(number) || 0).toLocaleString('en-NG');
    }

    setConnectionStatus(message) {
        this.setText('connectionStatus', message);
    }

    setLastUpdated() {
        this.setText(
            'lastUpdated',
            `Last updated: ${new Date().toLocaleTimeString('en-NG')}`
        );
    }
}

export default SituationBroadcast;
