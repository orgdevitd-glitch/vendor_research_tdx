import { REQUEST_COLUMNS } from '../server/repositories/GoogleSheetsResearchRepository.js';

const RESULTS_HEADERS = ['id', 'displayId', 'status', 'resultJson', 'updatedAt'];
const EVENTS_HEADERS = ['researchId', 'event', 'payloadJson', 'at'];

function main() {
  console.log('Expected ResearchRequests headers (row 1):');
  console.log(REQUEST_COLUMNS.join('\t'));
  console.log('\nExpected ResearchResults headers (row 1):');
  console.log(RESULTS_HEADERS.join('\t'));
  console.log('\nExpected ResearchEvents headers (row 1):');
  console.log(EVENTS_HEADERS.join('\t'));
  console.log(`
Create a Google Spreadsheet with three sheets named via env:
  RESEARCH_REQUESTS_SHEET (default ResearchRequests)
  RESEARCH_RESULTS_SHEET (default ResearchResults)
  RESEARCH_EVENTS_SHEET (default ResearchEvents)

Paste the header rows above into row 1 of each sheet.
Share the spreadsheet with your service account (Editor).
`);
}

main();
