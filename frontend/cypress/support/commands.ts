// ***********************************************
// Custom commands for NetSentry AI testing
// ***********************************************

// Login command
Cypress.Commands.add('login', (username = 'admin', password = 'admin') => {
    cy.visit('/');
    cy.get('input[type="text"]').first().type(username);
    cy.get('input[type="password"]').type(password);
    cy.contains('button', 'Login').click();
    cy.url().should('not.include', '/login');
});

// Logout command
Cypress.Commands.add('logout', () => {
    cy.contains('button', 'Logout').click();
    cy.url().should('include', '/login');
});

// Type definitions for custom commands
declare global {
    namespace Cypress {
        interface Chainable {
            login(username?: string, password?: string): Chainable<void>;
            logout(): Chainable<void>;
        }
    }
}

export { };
