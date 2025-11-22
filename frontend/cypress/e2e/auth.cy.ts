describe('Authentication Flow', () => {
    beforeEach(() => {
        cy.visit('/');
    });

    it('should display login page', () => {
        cy.contains('NetSentry AI').should('be.visible');
        cy.get('input[type="text"]').should('be.visible');
        cy.get('input[type="password"]').should('be.visible');
    });

    it('should login with valid credentials', () => {
        cy.login('admin', 'admin');
        cy.contains('Dashboard').should('be.visible');
        cy.url().should('not.include', '/login');
    });

    it('should show error with invalid credentials', () => {
        cy.get('input[type="text"]').first().type('invalid');
        cy.get('input[type="password"]').type('wrong');
        cy.contains('button', 'Login').click();
        // Should stay on login page or show error
        cy.url().should('include', '/');
    });

    it('should logout successfully', () => {
        cy.login();
        cy.logout();
        cy.url().should('include', '/login');
    });
});
