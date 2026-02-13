import "@testing-library/jest-dom";
import { server } from "./mocks/server";
import { resetTickets } from "./mocks/handlers";

beforeAll(() => server.listen());
afterEach(() => {
  server.resetHandlers();
  resetTickets();
});
afterAll(() => server.close());
