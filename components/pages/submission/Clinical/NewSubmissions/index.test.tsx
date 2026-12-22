/*
 *
 * Copyright (c) 2026 The Ontario Institute for Cancer Research. All rights reserved
 *
 *  This program and the accompanying materials are made available under the terms of
 *  the GNU Affero General Public License v3.0. You should have received a copy of the
 *  GNU Affero General Public License along with this program.
 *   If not, see <http://www.gnu.org/licenses/>.
 *
 *  THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY
 *  EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES
 *  OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT
 *  SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT,
 *  INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED
 *  TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS;
 *  OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER
 *  IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN
 *  ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 *
 */

import { ThemeProvider } from '@emotion/react';
import { render as rtlRender, screen } from '@testing-library/react';
import { ReactElement } from 'react';

import defaultTheme from '#components/theme';

import NewSubmissions from './index';

jest.mock('#global/hooks/useAuthContext', () => () => ({ token: undefined, userHasClinicalAccess: true }));
jest.mock('#global/hooks/useMuseData', () => () => ({ awaitingResponse: false, fetchMuseData: jest.fn() }));
jest.mock('../../../../theme/sourcesanspro.css', () => ({}));
jest.mock('./DropZone', () => () => null);
jest.mock('#components/pages/submission/ConfirmSubmissionModal', () => () => null);

const render = (ui: ReactElement) => rtlRender(<ThemeProvider theme={defaultTheme}>{ui}</ThemeProvider>);

describe('Clinical NewSubmissions upload instructions', () => {
	test('links the metadata TSV template pinned to the CIDGOH 5.6.5 schema commit', () => {
		render(<NewSubmissions />);

		expect(screen.getByRole('link', { name: 'metadata TSV Template' })).toHaveProperty(
			'href',
			'https://github.com/imicroseq/metadata-schemas/blob/bc0768936cf2b6f21fff52e57ee89a7d07e0a408/consensus_sequence/virusseq_metadata_template.tsv',
		);
	});

	test('links the accepted values reference to the SOP pinned to the PGPv5.6.5 tag', () => {
		render(<NewSubmissions />);

		expect(screen.getByRole('link', { name: 'in this resource' })).toHaveProperty(
			'href',
			'https://github.com/cidgoh/pathogen-genomics-package/blob/PGPv5.6.5/templates/canada_covid19/SOP.pdf',
		);
	});

	test('tells labs to enter 90+ for a host aged 90 or older', () => {
		render(<NewSubmissions />);

		expect(screen.getByText(/For a host aged 90 or older, enter/)).toBeTruthy();
	});
});
