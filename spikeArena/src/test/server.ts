import { setupServer } from "msw/node";

/** API simulada, só para testes. Cada teste registra as respostas de que precisa. */
export const server = setupServer();
