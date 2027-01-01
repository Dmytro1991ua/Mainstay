// The server's largest page. Searching a picker loads every page, and the server allows only 100
// requests per 15 minutes from one address, so smaller pages could use that up.
export const PICKER_PAGE_SIZE = 100;
